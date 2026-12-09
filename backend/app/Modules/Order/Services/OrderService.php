<?php
declare(strict_types=1);
namespace App\Modules\Order\Services;
use App\Core\ApiException;
use App\Modules\Order\Repositories\OrderRepository;
use App\Modules\Order\Entities\OrderStatus;
use App\Modules\Cart\Services\CartService;
use App\Modules\Product\Services\CatalogService;
use App\Modules\Site\Services\SiteService;
use App\Modules\User\Services\UserService;
use App\Support\Input;
use App\Support\Money;
use PDO;
final readonly class OrderService
{
    public function __construct(private PDO $pdo,private OrderRepository $orders,private CartService $cart,private CatalogService $catalog,private SiteService $site,private UserService $users){}
    public function coupons():array{return array_map(static fn($c)=>['code'=>$c['code'],'basisPoints'=>(int)$c['basis_points'],'maxDiscount'=>$c['max_discount']],$this->orders->coupons());}
    public function couponListing(array $query=[]):array
    {
        $this->users->requireAdmin();
        $page=$this->orders->couponListing($query);
        $page['items']=array_map(static fn($c)=>[
            'id'=>(string)$c['id'],
            'code'=>$c['code'],
            'basisPoints'=>(int)$c['basis_points'],
            'maxDiscount'=>(string)$c['max_discount'],
            'active'=>(bool)$c['active'],
            'createdAt'=>str_replace(' ','T',$c['created_at']).'Z',
        ],$page['items']);
        return $page;
    }
    public function saveCoupon(array $data):int
    {
        $this->users->requireAdmin();
        $idText=Input::text($data,'id',20);
        $id=$idText!==''?Input::id($idText):null;
        if($id!==null&&!$this->orders->findCoupon($id))throw new ApiException('Không tìm thấy mã giảm giá.',404);
        $code=strtoupper(Input::text($data,'code',40,3));
        if(!preg_match('/^[A-Z0-9_-]{3,40}$/D',$code))throw new ApiException('Mã giảm giá chỉ gồm chữ in hoa, số, gạch ngang hoặc gạch dưới (3–40 ký tự).',422,['code'=>'Mã giảm giá chỉ gồm chữ in hoa, số, - hoặc _ (3–40 ký tự).']);
        $basisPoints=Input::integer($data['basisPoints']??null,1,10000);
        $maxDiscount=Money::decimal(Money::minor($data['maxDiscount']??'0'));
        $active=(bool)($data['active']??true);
        $existing=$this->orders->findCouponByCode($code);
        if($existing&&(int)$existing['id']!==$id)throw new ApiException('Mã giảm giá này đã tồn tại.',422,['code'=>'Mã giảm giá này đã tồn tại.']);
        return $this->orders->saveCoupon($id,$code,$basisPoints,$maxDiscount,$active);
    }
    public function deleteCoupon(int $id):void
    {
        $this->users->requireAdmin();
        if(!$this->orders->findCoupon($id))throw new ApiException('Không tìm thấy mã giảm giá.',404);
        $this->orders->deleteCoupon($id);
    }
    /** Authoritative read-only quote using the same money rules and locks as checkout. */
    public function quote(array $data):array
    {
        $user=$this->users->requireUser();$mode=Input::text($data,'mode',20);
        if(!in_array($mode,['buy-now','cart'],true))throw new ApiException('Hình thức thanh toán không hợp lệ.');
        $coupon=strtoupper(Input::text($data,'coupon',40));
        $selection=$mode==='buy-now'?[['productId'=>(string)Input::id($data['productId']??null),'quantity'=>Input::integer($data['quantity']??null,1,10000)]]:null;
        $this->pdo->beginTransaction();
        try{
            $this->users->requireUser(true);
            $cart=$selection??$this->cart->lockedItems((int)$user['id']);
            if(!$cart)throw new ApiException('Giỏ hàng đang trống. Vui lòng chọn sản phẩm.',409,[],'CHECKOUT_CART_EMPTY');
            $items=$this->catalog->quoteItems($cart);$quote=$this->price($items,$coupon);
            $this->pdo->commit();return [...$quote,'items'=>$items];
        }catch(\Throwable $error){$this->pdo->rollBack();throw $error;}
    }
    private function price(array $items,string $coupon):array
    {
        $subtotal=0;
        foreach($items as$item){$subtotal+=Money::multiply(Money::minor($item['price']),$item['quantity']);Money::decimal($subtotal);}
        $discount=0;$matched=$coupon==='';$promotion=null;
        foreach($this->orders->coupons()as$c)if($c['code']===$coupon){$discount=min(Money::discount($subtotal,(int)$c['basis_points']),Money::minor($c['max_discount']));$matched=true;$promotion=['code'=>$c['code'],'basis_points'=>(int)$c['basis_points'],'max_discount'=>Money::decimal(Money::minor($c['max_discount']))];}
        if(!$matched)throw new ApiException('Mã ưu đãi đã hết hiệu lực hoặc không hợp lệ. Vui lòng bỏ mã hoặc chọn mã khác.',422,[],'CHECKOUT_COUPON_INVALID');
        $settings=array_map(static fn($value)=>Money::decimal(Money::minor($value)),$this->site->shipping());$shipping=$subtotal-$discount>=Money::minor($settings['freeFrom'])?0:Money::minor($settings['fee']);
        $total=$subtotal-$discount+$shipping;Money::decimal($total);
        $lines=array_map(static fn($item)=>[(string)$item['productId'],(int)$item['quantity'],Money::decimal(Money::minor($item['price']))],$items);
        usort($lines,static fn($a,$b)=>(int)$a[0]<=>(int)$b[0]);
        $fingerprint=hash('sha256',json_encode([$lines,$settings,$promotion],JSON_THROW_ON_ERROR));
        return ['subtotal'=>Money::decimal($subtotal),'discount'=>Money::decimal($discount),'shipping'=>Money::decimal($shipping),'total'=>Money::decimal($total),'coupon'=>$coupon,'shippingSettings'=>$settings,'promotion'=>$promotion,'fingerprint'=>$fingerprint];
    }
    public function checkout(array $data,bool $buyNow=false):string
    {
        $user=$this->users->requireUser();$name=Input::text($data,'name',150,2);$phone=preg_replace('/\s+/','',Input::text($data,'phone',30,10));
        if(!preg_match('/^(0|\+84)[0-9]{9,10}$/D',$phone))throw new ApiException('Số điện thoại không hợp lệ.',422,['phone'=>'Số điện thoại không hợp lệ.']);
        $address=Input::text($data,'address',2000,10);$note=Input::text($data,'note',2000);$coupon=strtoupper(Input::text($data,'coupon',40));
        // Buy Now reserves its own selection without reading or modifying the persisted cart.
        $selection=$buyNow?[['productId'=>(string)Input::id($data['productId']??null),'quantity'=>Input::integer($data['quantity']??null,1,10000)]]:null;
        $key=Input::text($data,'idempotencyKey',80,32);
        if(!preg_match('/^[a-zA-Z0-9_-]{32,80}$/D',$key))throw new ApiException('Mã xác nhận đặt hàng không hợp lệ.',422,['idempotencyKey'=>'Mã xác nhận không hợp lệ.']);
        $expected=isset($data['expectedTotal'])?Money::decimal(Money::minor($data['expectedTotal'])):null;
        $expectedQuote=Input::text($data,'expectedQuote',64);
        if($expectedQuote!==''&&!preg_match('/^[a-f0-9]{64}$/D',$expectedQuote))throw new ApiException('Mã báo giá không hợp lệ.');
        $expectedPricing=null;
        if(array_key_exists('expectedPricing',$data)){
            if(!is_array($data['expectedPricing']))throw new ApiException('Chi tiết báo giá không hợp lệ.');
            $expectedPricing=[];
            foreach(['subtotal','shipping','discount']as$field)$expectedPricing[$field]=Money::decimal(Money::minor($data['expectedPricing'][$field]??''));
        }
        $cartSelection=null;
        if(!$buyNow&&array_key_exists('cartItems',$data)){
            if(!is_array($data['cartItems'])||!array_is_list($data['cartItems'])||count($data['cartItems'])>100)throw new ApiException('Danh sách giỏ hàng không hợp lệ.',422);
            $cartSelection=[];
            foreach($data['cartItems']as$item){
                if(!is_array($item))throw new ApiException('Dòng giỏ hàng không hợp lệ.',422);
                $id=Input::id($item['productId']??null);
                if(isset($cartSelection[$id]))throw new ApiException('Sản phẩm bị lặp trong giỏ hàng.',422);
                $cartSelection[$id]=Input::integer($item['quantity']??null,1,10000);
            }
            ksort($cartSelection,SORT_NUMERIC);
        }
        // Only accepted fields participate; price is always resolved by the catalog.
        $normalized=[$buyNow?'buy-now':'cart',$name,$phone,$address,$note,$coupon,$selection,$cartSelection,$expected];
        // Preserve #88's hash contract for persisted intents without a quote fingerprint.
        if($expectedQuote!=='')$normalized[]=$expectedQuote;
        if($expectedPricing!==null)$normalized[]=$expectedPricing;
        $payload=hash('sha256',json_encode($normalized,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE));
        $this->pdo->beginTransaction();
        try{
            // Lock/recheck the owner before FK inserts and profile updates: parallel sessions
            // must not hold shared FK locks while waiting for the same intent's unique key.
            $this->users->requireUser(true);
            $intent=$this->orders->claimIntent((int)$user['id'],$key,$payload);
            if(!hash_equals($intent['payload_hash'],$payload))throw new ApiException('Mã đặt hàng đã dùng với nội dung khác. Vui lòng kiểm tra đơn hàng trước.',409,['idempotencyKey'=>'Không được đổi nội dung khi gửi lại cùng mã đặt hàng.'],'CHECKOUT_INTENT_CONFLICT');
            if($intent['order_id']!==null){$this->pdo->commit();return (string)$intent['order_id'];}
            $cart=$selection??$this->cart->lockedItems((int)$user['id']);if($cart===[])throw new ApiException('Giỏ hàng đang trống.',409,[],'CHECKOUT_CART_EMPTY');
            if($cartSelection!==null){
                $actual=[];foreach($cart as$item)$actual[(int)$item['productId']]=(int)$item['quantity'];ksort($actual,SORT_NUMERIC);
                if($actual!==$cartSelection)throw new ApiException('Giỏ hàng đã thay đổi. Vui lòng kiểm tra lại trước khi đặt hàng.',409,[],'CHECKOUT_CART_CHANGED');
            }
            $items=$this->catalog->reserve($cart);$quote=$this->price($items,$coupon);
            $subtotal=Money::minor($quote['subtotal']);$discount=Money::minor($quote['discount']);$shipping=Money::minor($quote['shipping']);$total=Money::minor($quote['total']);
            if(($expected!==null&&Money::minor($expected)!==$total)||($expectedQuote!==''&&!hash_equals($quote['fingerprint'],$expectedQuote))){
                $changes=[];
                foreach(['subtotal'=>'CHECKOUT_PRICE_CHANGED','shipping'=>'CHECKOUT_SHIPPING_CHANGED','discount'=>'CHECKOUT_PROMOTION_CHANGED']as$field=>$code)if($expectedPricing!==null&&$expectedPricing[$field]!==$quote[$field])$changes[]=$code;
                throw new ApiException('Giá, phí giao hàng hoặc ưu đãi đã thay đổi. Vui lòng xem và xác nhận báo giá mới.',409,[],count($changes)===1?$changes[0]:'CHECKOUT_QUOTE_CHANGED');
            }
            $number='TZ-'.gmdate('Ymd').'-'.strtoupper(bin2hex(random_bytes(5)));
            $id=$this->orders->create([(int)$user['id'],$number,$name,$phone,$address,$note,Money::decimal($total),Money::decimal($subtotal),Money::decimal($discount),Money::decimal($shipping),$coupon?:null],$items);
            if(!$buyNow)$this->cart->clear((int)$user['id']);
            $this->users->profile(['name'=>$name,'phone'=>$phone,'address'=>$address]);
            $this->orders->completeIntent((int)$intent['id'],$id);
            $this->pdo->commit();return(string)$id;
        }catch(\Throwable $e){$this->pdo->rollBack();throw $e;}
    }
    public function listing(array $q=[],bool $admin=false):array
    {
        $user=$admin?$this->users->requireAdmin():$this->users->requireUser();
        $p=$this->orders->listing($q,$admin?null:(int)$user['id']);$p['items']=array_map($this->present(...),$p['items']);return $p;
    }
    public function get(int $id,bool $admin=false):array
    {
        $user=$this->users->requireUser();$r=$this->orders->find($id)??throw new ApiException('Không tìm thấy đơn hàng.',404);
        if($user['role']!=='ADMIN'&&(int)$r['user_id']!==(int)$user['id'])throw new ApiException('Không tìm thấy đơn hàng.',404);
        return $this->present($r);
    }
    public function status(array $data):void
    {
        $this->users->requireAdmin();$id=Input::id($data['id']??null);
        $next=OrderStatus::tryFrom(Input::text($data,'status',20))??throw new ApiException('Trạng thái không hợp lệ.');
        $this->pdo->beginTransaction();
        try{
            $row=$this->orders->find($id,true)??throw new ApiException('Không tìm thấy đơn hàng.',404);
            $current=OrderStatus::from($row['status']);if(!$current->canTransitionTo($next))throw new ApiException('Không thể chuyển trạng thái đơn hàng.',409);
            if($next===OrderStatus::Cancelled){if($row['inventory_restored_at']!==null)throw new ApiException('Đơn hàng đã hoàn kho.',409);$this->catalog->restore($this->orders->items($id));}
            $this->orders->status($id,$next->value);$this->pdo->commit();
        }catch(\Throwable $e){$this->pdo->rollBack();throw $e;}
    }
    public function stats():array{$this->users->requireAdmin();return $this->orders->stats();}
    public function counts(array $ids):array{$this->users->requireAdmin();return $this->orders->counts($ids);}
    private function present(array $r):array
    {
        return ['id'=>(string)$r['id'],'number'=>$r['order_number'],'userId'=>(string)$r['user_id'],'name'=>$r['recipient_name'],'phone'=>$r['phone'],'address'=>$r['shipping_address'],'note'=>$r['note']??'',
            'items'=>$this->orders->items((int)$r['id']),'subtotal'=>$r['subtotal'],'discount'=>$r['discount'],'shipping'=>$r['shipping_fee'],'total'=>$r['total_amount'],'status'=>$r['status'],'createdAt'=>str_replace(' ','T',$r['created_at']).'Z'];
    }
}

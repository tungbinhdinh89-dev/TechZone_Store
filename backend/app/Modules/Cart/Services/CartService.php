<?php
declare(strict_types=1);
namespace App\Modules\Cart\Services;
use App\Core\ApiException;
use App\Modules\Cart\Repositories\CartRepository;
use App\Modules\Product\Services\CatalogService;
use App\Modules\User\Services\UserService;
use App\Support\Input;
use PDO;
use App\Support\Money;
final readonly class CartService
{
    public function __construct(private PDO $pdo,private CartRepository $carts,private CatalogService $catalog,private UserService $users){}
    public function items():array
    {
        $user=$this->users->current();return $user?$this->carts->items((int)$user['id']):($_SESSION['cart']??[]);
    }
    public function change(array $data,bool $add=false):void
    {
        $id=Input::id($data['productId']??null);$quantity=Input::integer($data['quantity']??1,$add?1:0,10000);
        $user=$this->users->current();
        if(!$user){
            $items=$this->items();$old=0;foreach($items as $i)if((int)$i['productId']===$id)$old=$i['quantity'];
            $quantity=$add?$old+$quantity:$quantity;
            if($quantity>0){$p=$this->catalog->get($id);if($quantity>$p['stock'])throw new ApiException('Số lượng vượt quá tồn kho.',409);}
            $items=array_values(array_filter($items,static fn($i)=>(int)$i['productId']!==$id));
            if($quantity>0)$items[]=['productId'=>(string)$id,'quantity'=>$quantity];
            if(count($items)>100)throw new ApiException('Giỏ hàng tối đa 100 sản phẩm.');
            $_SESSION['cart']=$items;return;
        }
        $this->pdo->beginTransaction();
        try{
            $cart=$this->carts->lock((int)$user['id']);$items=$this->carts->items((int)$user['id']);$old=0;
            foreach($items as $i)if((int)$i['productId']===$id)$old=$i['quantity'];
            $quantity=$add?$old+$quantity:$quantity;
            if($quantity>0){$p=$this->catalog->get($id);if($quantity>10000||$quantity>$p['stock'])throw new ApiException('Số lượng vượt quá tồn kho.',409);}
            if($old===0&&$quantity>0&&count($items)>=100)throw new ApiException('Giỏ hàng tối đa 100 sản phẩm.');
            $this->carts->set($cart,$id,$quantity);$this->pdo->commit();
        }catch(\Throwable $e){$this->pdo->rollBack();throw $e;}
    }
    public function mergeGuest(int $user):void
    {
        $guest=$_SESSION['cart']??[];if($guest===[])return;
        $this->pdo->beginTransaction();
        try{
            $cart=$this->carts->lock($user);$items=$this->carts->items($user);$map=[];
            foreach([...$items,...$guest]as$i)$map[(int)$i['productId']]=($map[(int)$i['productId']]??0)+(int)$i['quantity'];
            foreach(array_slice($map,0,100,true)as$id=>$qty){
                try{$p=$this->catalog->get($id);$this->carts->set($cart,$id,min($qty,$p['stock'],10000));}
                catch(ApiException $e){if($e->status!==404)throw $e;}
            }
            $this->pdo->commit();$_SESSION['cart']=[];
        }catch(\Throwable $e){$this->pdo->rollBack();throw $e;}
    }
    public function lockedItems(int $user):array
    {
        if(!$this->pdo->inTransaction())throw new \LogicException('Cart locking requires a Sales transaction.');
        $this->carts->lock($user);return $this->carts->items($user);
    }
    public function clear(int $user):void
    {
        if(!$this->pdo->inTransaction())throw new \LogicException('Cart clearing requires a Sales transaction.');
        $this->carts->clear($user);
    }

    private function present(array $row):array
    {
        return ['id'=>(string)$row['id'],'userId'=>(string)$row['user_id'],'status'=>$row['processing_status'],'version'=>(int)$row['revision'],
            'updatedAt'=>str_replace(' ','T',$row['updated_at']).'Z','processedBy'=>$row['processing_by']?(string)$row['processing_by']:null,
            'processedAt'=>$row['processing_updated_at']?str_replace(' ','T',$row['processing_updated_at']).'Z':null,
            'lineCount'=>(int)($row['line_count']??0),'quantity'=>(int)($row['quantity']??0)];
    }

    public function listing(array $query):array
    {
        $this->users->requireAdmin();$page=$this->carts->listing($query);
        $owners=[];foreach($this->users->summaries(array_map('intval',array_column($page['items'],'user_id'))) as $owner)$owners[$owner['id']]=$owner;
        $page['items']=array_map(fn($row)=>[...$this->present($row),'owner'=>$owners[$row['user_id']]??null],$page['items']);return $page;
    }

    public function detail(int $id):array
    {
        $this->users->requireAdmin();$this->pdo->beginTransaction();
        try{
            $row=$this->carts->find($id,true)??throw new ApiException('Không tìm thấy giỏ hàng.',404);
            $items=$this->carts->items((int)$row['user_id']);
            $this->pdo->commit();
        }catch(\Throwable $error){if($this->pdo->inTransaction())$this->pdo->rollBack();throw $error;}
        $products=[];foreach($this->catalog->related(array_map('intval',array_column($items,'productId'))) as $product)$products[$product['id']]=$product;
        $total=0;$quantity=0;
        foreach($items as &$item){
            $product=$products[$item['productId']]??null;
            $amount=Money::multiply(Money::minor($product['price']??'0'),$item['quantity']);$total+=$amount;$quantity+=$item['quantity'];
            $item=[...$item,'name'=>$product['name']??'Sản phẩm không còn khả dụng','sku'=>$product['sku']??'','price'=>$product['price']??'0.00','stock'=>$product['stock']??0,'status'=>$product['status']??'discontinued','image'=>$product['image']??'','subtotal'=>Money::decimal($amount)];
        }unset($item);
        return [...$this->present($row),'lineCount'=>count($items),'quantity'=>$quantity,'owner'=>$this->users->summaries([(int)$row['user_id']])[0]??null,'items'=>$items,'subtotal'=>Money::decimal($total)];
    }

    public function processing(array $data):void
    {
        $this->users->requireAdmin();
        if(array_diff(array_keys($data),['id','status','version'])!==[])throw new ApiException('Chỉ được cập nhật trạng thái xử lý giỏ hàng.');
        $id=Input::id($data['id']??null);$status=Input::text($data,'status',20,1);$version=Input::integer($data['version']??null,0,PHP_INT_MAX,'version');
        $transitions=['unprocessed'=>['processing'],'processing'=>['processed','unprocessed'],'processed'=>['unprocessed']];
        if(!isset($transitions[$status]))throw new ApiException('Trạng thái giỏ không hợp lệ.');
        $this->pdo->beginTransaction();
        try{
            $row=$this->carts->find($id,true)??throw new ApiException('Không tìm thấy giỏ hàng.',404);
            $actor=$this->users->requireAdmin();
            if((int)$row['revision']!==$version)throw new ApiException('Giỏ hàng đã thay đổi. Hãy tải lại trước khi cập nhật.',409);
            if($this->carts->items((int)$row['user_id'])===[])throw new ApiException('Giỏ đang trống hoặc đã checkout; không thể đánh dấu xử lý.',409);
            if(!in_array($status,$transitions[$row['processing_status']],true))throw new ApiException('Chuyển trạng thái giỏ không hợp lệ.',409);
            $this->carts->processing($id,$status,(int)$actor['id']);$this->pdo->commit();
        }catch(\Throwable $error){if($this->pdo->inTransaction())$this->pdo->rollBack();throw $error;}
    }
}

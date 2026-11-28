<?php
declare(strict_types=1);
namespace App\Modules\Cart\Repositories;
use PDO;
use App\Support\Input;
use App\Support\Page;
final readonly class CartRepository
{
    public function __construct(private PDO $pdo) {}
    public function items(int $user):array
    {
        $s=$this->pdo->prepare('SELECT i.product_id,i.quantity FROM cart_items i JOIN carts c ON c.id=i.cart_id WHERE c.user_id=? ORDER BY i.product_id');$s->execute([$user]);
        return array_map(static fn($r)=>['productId'=>(string)$r['product_id'],'quantity'=>(int)$r['quantity']],$s->fetchAll());
    }
    public function lock(int $user):int
    {
        $this->pdo->prepare('INSERT INTO carts(user_id) VALUES(?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)')->execute([$user]);
        $s=$this->pdo->prepare('SELECT id FROM carts WHERE user_id=? FOR UPDATE');$s->execute([$user]);return(int)$s->fetchColumn();
    }
    public function set(int $cart,int $product,int $quantity):void
    {
        $old=$this->pdo->prepare('SELECT quantity FROM cart_items WHERE cart_id=? AND product_id=?');$old->execute([$cart,$product]);
        if ((int)$old->fetchColumn() === $quantity) return;
        if($quantity===0)$this->pdo->prepare('DELETE FROM cart_items WHERE cart_id=? AND product_id=?')->execute([$cart,$product]);
        else $this->pdo->prepare('INSERT INTO cart_items(cart_id,product_id,quantity) VALUES(?,?,?) ON DUPLICATE KEY UPDATE quantity=?')->execute([$cart,$product,$quantity,$quantity]);
        $this->touch($cart);
    }
    public function clear(int $user):void
    {
        $this->pdo->prepare('DELETE i FROM cart_items i JOIN carts c ON c.id=i.cart_id WHERE c.user_id=?')->execute([$user]);
        $this->pdo->prepare("UPDATE carts SET processing_status='unprocessed',processing_by=NULL,processing_updated_at=NULL,revision=revision+1,updated_at=UTC_TIMESTAMP() WHERE user_id=?")->execute([$user]);
    }

    private function touch(int $id):void
    {
        $this->pdo->prepare("UPDATE carts SET processing_status='unprocessed',processing_by=NULL,processing_updated_at=NULL,revision=revision+1,updated_at=UTC_TIMESTAMP() WHERE id=?")->execute([$id]);
    }

    public function listing(array $query):array
    {
        $where='1=1';$parameters=[];
        $q=Input::text($query,'q',100);
        if($q!==''){$where.=' AND (CAST(c.id AS CHAR) LIKE ? ESCAPE \'!\' OR CAST(c.user_id AS CHAR) LIKE ? ESCAPE \'!\')';$parameters=[Page::pattern($q),Page::pattern($q)];}
        $status=Input::text($query,'status',20);
        if($status!==''){
            if(!in_array($status,['unprocessed','processing','processed'],true))throw new \App\Core\ApiException('Trạng thái giỏ không hợp lệ.');
            $where.=' AND c.processing_status=?';$parameters[]=$status;
        }
        return Page::query($this->pdo,"SELECT c.*, (SELECT COUNT(*) FROM cart_items i WHERE i.cart_id=c.id) AS line_count, (SELECT COALESCE(SUM(i.quantity),0) FROM cart_items i WHERE i.cart_id=c.id) AS quantity FROM carts c WHERE $where ORDER BY c.updated_at DESC,c.id DESC","SELECT COUNT(*) FROM carts c WHERE $where",$parameters,$query);
    }

    public function find(int $id,bool $lock=false):?array
    {
        $query=$this->pdo->prepare('SELECT * FROM carts WHERE id=?'.($lock?' FOR UPDATE':''));$query->execute([$id]);return $query->fetch()?:null;
    }

    public function processing(int $id,string $status,int $actor):void
    {
        $this->pdo->prepare('UPDATE carts SET processing_status=?,processing_by=?,processing_updated_at=UTC_TIMESTAMP(),revision=revision+1,updated_at=UTC_TIMESTAMP() WHERE id=?')->execute([$status,$actor,$id]);
    }
}

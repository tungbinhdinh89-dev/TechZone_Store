<?php
declare(strict_types=1);
namespace App\Modules\Comment\Services;
use App\Modules\Comment\Repositories\CommentRepository;
use App\Modules\User\Services\UserService;
use App\Modules\Article\Services\ArticleService;
use App\Modules\Product\Services\CatalogService;
use App\Support\Input;
use App\Core\ApiException;
final readonly class CommentService
{
    public function __construct(private CommentRepository $comments,private UserService $users,private ArticleService $articles,private CatalogService $catalog){}
    public function listing(array $q=[],bool $admin=false):array
    {
        $p=$this->comments->listing($q,$admin);$names=$this->users->names(array_column($p['items'],'user_id'));
        $p['items']=array_map(static function($r) use ($names) {
            $isProduct=!empty($r['product_id']);
            $rating=isset($r['rating'])&&$r['rating']!==null?(int)$r['rating']:null;
            $extra=$isProduct?('SP #'.$r['product_id'].($rating?' · '.$rating.'★':'')):(string)($r['article_id']??'');
            return ['id'=>(string)$r['id'],'title'=>$names[$r['user_id']]??'Thành viên','body'=>$r['content'],'extra'=>$extra,'image'=>'','status'=>$r['status']==='approved'?'published':$r['status'],'userId'=>(string)$r['user_id'],'productId'=>$isProduct?(string)$r['product_id']:null,'rating'=>$rating,'createdAt'=>str_replace(' ','T',$r['created_at']).'Z'];
        },$p['items']);return $p;
    }
    public function create(array $d):void{$u=$this->users->requireUser();$id=Input::id($d['articleId']??null);$this->articles->get($id);$this->comments->create($id,(int)$u['id'],Input::text($d,'body',10000,1));}
    public function createProductReview(array $d):void
    {
        $u=$this->users->requireUser();
        $id=Input::id($d['productId']??null);
        $this->catalog->get($id);
        $rating=Input::int($d,'rating',1,5);
        $this->comments->createProductReview($id,(int)$u['id'],$rating,Input::text($d,'body',10000,1));
    }
    public function save(array $d):void
    {
        $this->users->requireAdmin();$status=match(Input::text($d,'status',20)){'published'=>'approved','pending'=>'pending','hidden'=>'hidden',default=>throw new ApiException('Trạng thái không hợp lệ.')};
        $this->comments->save(Input::id($d['id']??null),Input::text($d,'body',10000,1),$status);
    }
    public function delete(int $id):void{$this->users->requireAdmin();$this->comments->delete($id);}
    public function pending():int{return $this->comments->pending();}
}

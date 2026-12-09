<?php
declare(strict_types=1);
namespace App\Http;
use App\Application;
use App\Core\ApiException;
use App\Core\Response;
use App\Core\View;
use App\Modules\Site\Services\SeoService;
use App\Support\Input;

/** Public presentation only: never reads sessions, carts, users, or private orders. */
final readonly class PublicController
{
    public const PAGES=['/'=>'Trang chủ','/products'=>'Sản phẩm','/about'=>'Giới thiệu','/services'=>'Dịch vụ','/pricing'=>'Bảng giá dịch vụ','/news'=>'Tin công nghệ','/faq'=>'Câu hỏi thường gặp','/contact'=>'Liên hệ','/policies'=>'Điều khoản và quyền riêng tư'];
    public function __construct(private Application $app,private View $view,private SeoService $seo){}
    public function show(string $path,array $query=[]):Response
    {
        $page=$this->prepare($path,$query);
        if($page['redirect']??false)return new Response('',301,['Location'=>$page['canonicalPath'],'Cache-Control'=>'no-cache']);
        $content=$this->view->render($page['template'],$page);
        $html=$this->view->render('layouts/storefront',[...$page,'content'=>$content,'bundle'=>$this->bundle()]);
        return new Response($html,$page['meta']['status'],['Content-Type'=>'text/html; charset=utf-8','Cache-Control'=>'no-cache','X-Robots-Tag'=>$page['meta']['robots']]);
    }
    public function metadata(string $route):Response
    {
        if(!str_starts_with($route,'/')||str_starts_with($route,'//')||str_contains($route,'#')||strlen($route)>2500)throw new ApiException('Đường dẫn không hợp lệ.',422);
        $parts=parse_url($route);$query=[];parse_str($parts['query']??'',$query);
        $page=$this->prepare($parts['path']??'/',$query);
        return Response::json($page['meta'],$page['meta']['status']);
    }
    private function prepare(string $path,array $query):array
    {
        $p=$this->app->site->presentation();$brand=$p['brand-name']?:'TechZone';
        $page=['presentation'=>$p,'categories'=>$this->app->catalog->categories(),'pagePath'=>$path,'route'=>$path,'canonicalPath'=>$path,'template'=>'public/seo-content','items'=>[],'pagination'=>null,'product'=>null,'article'=>null,'query'=>[],'heading'=>self::PAGES[$path]??'','intro'=>'','mode'=>'content'];
        $page['route']=$path.($query?'?'.http_build_query($query,'','&',PHP_QUERY_RFC3986):'');
        try{
            $allowed=match($path){'/products','/favorites'=>['category','q','brand','sort','stock','sale','minPrice','maxPrice','page'],'/services','/pricing','/faq'=>['q','page'],'/news'=>['q','section','page'],'/checkout'=>['buyNow','quantity','coupon'],'/account'=>['tab','page','status'],default=>preg_match('~^/news/[1-9][0-9]*$~D',$path)?['commentPage']:[]};
            $params=[];
            foreach($allowed as$key)if(isset($query[$key])){$value=Input::text($query,$key,in_array($key,['q'],true)?100:180);if($value!=='')$params[$key]=$value;}
            $number=Input::integer($params['page']??1,1,1000000);if($number===1)unset($params['page']);else$params['page']=(string)$number;
            if(isset($params['commentPage'])) { $commentPage=Input::integer($params['commentPage'],1,1000000); if($commentPage===1)unset($params['commentPage']);else$params['commentPage']=(string)$commentPage; }
            $canonical=$path.($params?'?'.http_build_query($params,'','&',PHP_QUERY_RFC3986):'');$page['query']=$params;$page['route']=$canonical;$page['canonicalPath']=$canonical;
            $index=!array_diff(array_keys($params),['category','page']);$keywords='';$title='';$description='';
            if($path==='/'){
                $page['heading']=$p['hero-title']?:'Máy tính và linh kiện chính hãng';$page['intro']=$p['hero-description'];
                $page['items']=$this->app->catalog->listing(['perPage'=>8,'sort'=>'featured'])['items'];$page['mode']='home';
                $title=$brand.' — Máy tính, linh kiện và dịch vụ';$description=$p['home-intro'].' '.$p['hero-description'];
            }elseif($path==='/products'){
                if(isset($params['category'])){
                    $category=null;foreach($this->app->catalog->categories()as$c)if($c['id']===$params['category'])$category=$c;
                    if(!$category)throw new ApiException('Không tìm thấy danh mục.',404);
                    $page['heading']='Sản phẩm '.$category['name'];
                }
                $result=$this->app->catalog->listing([...$params,'page'=>$number,'perPage'=>8,'sort'=>$params['sort']??'featured']);
                $page['items']=$result['items'];$page['pagination']=$result['pagination'];$page['mode']='products';
                $description='Khám phá '.$page['heading'].' tại '.$brand.'. Giá bán, thông số và tình trạng còn hàng được cập nhật từ cửa hàng.';
            }elseif(preg_match('~^/products/([^/]+)$~D',$path,$m)||preg_match('~^/product/([1-9][0-9]{0,17})$~D',$path,$m)){
                $product=str_starts_with($path,'/product/')?$this->app->catalog->get((int)$m[1]):$this->app->catalog->getBySlug($m[1]);
                $page['product']=[...$product,'specifications'=>implode("\n",$product['specs'])];$page['mode']='product';$page['template']='public/product';
                $canonical='/products/'.rawurlencode($product['slug']);$page['canonicalPath']=$canonical;$page['route']='/product/'.$product['id'];$page['redirect']=str_starts_with($path,'/product/');
                $page['heading']=$product['name'];$description=$product['description']?:$product['name'].' — '.implode(', ',$product['specs']);
            }elseif(preg_match('~^/news/([1-9][0-9]{0,17})$~D',$path,$m)){
                $article=$this->app->articles->get((int)$m[1]);$page['article']=$article;$page['template']='public/article';$page['mode']='article';
                $canonical=$path;
                $page['heading']=$article['title'];$title=$article['seoTitle']?:$article['title'];$description=$article['metaDescription']?:($article['summary']?:$article['body']);$keywords=$article['keywords'];
            }elseif($path==='/about'){
                $page['heading']=$p['about-title']?:'Giới thiệu '.$brand;$page['intro']=$p['about-intro'];$page['items']=$this->app->site->listing('company',['perPage'=>100])['items'];$description=$page['intro'];
            }elseif(in_array($path,['/services','/pricing','/news','/faq'],true)){
                $result=match($path){'/news'=>$this->app->articles->listing([...$params,'perPage'=>12]),'/faq'=>$this->app->faqs->listing($params),default=>$this->app->site->listing($path==='/pricing'?'pricing':'services',[...$params,'perPage'=>6])};
                $page['items']=$result['items'];$page['pagination']=$result['pagination'];$page['mode']=ltrim($path,'/');
                $description=match($path){'/news'=>'Bài viết, hướng dẫn và tin công nghệ mới từ '.$brand.'.','/faq'=>'Giải đáp mua hàng, giao nhận, thanh toán và bảo hành tại '.$brand.'.',default=>'Tìm dịch vụ và bảng giá chăm sóc, sửa chữa máy tính tại '.$brand.'.'};
            }elseif($path==='/contact'){
                $page['intro']=implode(' — ',array_filter([$p['setting-phone'],$p['setting-email'],$p['setting-address'],$p['setting-hours']]));$description='Liên hệ '.$brand.': '.$page['intro'];
            }elseif($path==='/policies'){
                $page['shipping']=$this->app->site->shipping();
                $page['intro']='Đơn hàng được xác nhận trước khi giao. Thanh toán khi nhận hàng (COD). Kiểm tra hàng cùng đơn vị vận chuyển. Thông tin tài khoản, đơn hàng và liên hệ được lưu để cung cấp dịch vụ; liên hệ cửa hàng để được hỗ trợ quyền riêng tư.';$description='Điều khoản mua hàng, giao nhận, COD và quyền riêng tư tại '.$brand.'.';
            }elseif(in_array($path,['/login','/register','/regiester','/cart','/checkout','/account','/favorites'],true)||preg_match('~^/order/[1-9][0-9]*$~D',$path)){
                $canonical=$path;
                $index=false;$page['heading']='Tài khoản và mua hàng';$page['intro']='Chức năng này cần JavaScript. Đăng nhập để xem dữ liệu của chính bạn; không có dữ liệu cá nhân trong HTML công khai.';$description=$page['intro'];
            }else throw new ApiException('Không tìm thấy trang.',404);
            if($page['pagination']&&$number>$page['pagination']['totalPages'])throw new ApiException('Không tìm thấy trang dữ liệu.',404);
            if(isset($params['q'])){$page['heading']='Tìm kiếm: '.$params['q'].' — '.$page['heading'];$description='Kết quả tìm kiếm '.$params['q'].'. '.$description;}
            if($number>1){$page['heading'].=' — Trang '.$number;$description.=' Trang '.$number.'.';}
            $page['meta']=$this->seo->metadata($title?:$page['heading'].' | '.$brand,$description?:$page['heading'].' tại '.$brand,$canonical,$index,$keywords);
        }catch(ApiException $e){
            $page['template']='public/seo-content';$page['items']=[];$page['pagination']=null;$page['mode']='error';$page['heading']=$e->getMessage();$page['intro']='Vui lòng quay lại trang chủ hoặc chọn nội dung khác.';
            $page['meta']=$this->seo->metadata($page['heading'],$page['intro'],$path,false,'',$e->status);
        }
        return $page;
    }
    private function bundle():?array
    {
        $file=dirname(__DIR__,3).'/frontend/dist/.vite/manifest.json';
        if(!is_file($file))return null;
        $entry=json_decode(file_get_contents($file),true,512,JSON_THROW_ON_ERROR)['index.html']??null;
        if(!$entry)return null;
        foreach([$entry['file'],...($entry['css']??[])]as$asset)if(!preg_match('~^assets/[a-zA-Z0-9_-]+\.(css|js)$~D',$asset))throw new \RuntimeException('Invalid frontend manifest.');
        return $entry;
    }
    public function sitemap(?string $section=null,string $number='1'):Response
    {
        $escape=static fn(string $s)=>htmlspecialchars($s,ENT_QUOTES|ENT_XML1,'UTF-8');$urls=[];
        if($section===null){
            $urls[]=$this->seo->url('/sitemap/pages.xml');
            foreach(['products','news']as$kind){$result=$kind==='products'?$this->app->catalog->sitemapPage(1):$this->app->articles->sitemapPage(1);if($result['pagination']['total']>0)for($i=1;$i<=$result['pagination']['totalPages'];$i++)$urls[]=$this->seo->url('/sitemap/'.$kind.'/'.$i.'.xml');}
            $root='sitemapindex';$tag='sitemap';
        }elseif($section==='pages'){
            foreach(array_keys(self::PAGES)as$path)$urls[]=$this->seo->url($path);
            foreach($this->app->catalog->categories()as$c)$urls[]=$this->seo->url('/products?'.http_build_query(['category'=>$c['id']],'','&',PHP_QUERY_RFC3986));
            $root='urlset';$tag='url';
        }else{
            if(!preg_match('/^[1-9][0-9]{0,5}$/D',$number))return new Response('',404);
            $result=$section==='products'?$this->app->catalog->sitemapPage((int)$number):$this->app->articles->sitemapPage((int)$number);
            if(!$result['pagination']['total']||(int)$number>$result['pagination']['totalPages'])return new Response('',404);
            foreach($result['items']as$item)$urls[]=$this->seo->url($section==='products'?'/products/'.rawurlencode($item['slug']):'/news/'.$item['id']);
            $root='urlset';$tag='url';
        }
        $xml='<?xml version="1.0" encoding="UTF-8"?><'.$root.' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach($urls as$url)$xml.='<'.$tag.'><loc>'.$escape($url).'</loc></'.$tag.'>';
        return new Response($xml.'</'.$root.'>',200,['Content-Type'=>'application/xml; charset=utf-8','Cache-Control'=>'no-cache']);
    }
}

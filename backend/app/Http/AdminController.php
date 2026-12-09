<?php
declare(strict_types=1);
namespace App\Http;

use App\Core\ApiException;
use App\Core\Response;
use App\Core\View;
use App\Modules\User\Services\UserService;

final readonly class AdminController
{
    public function __construct(private UserService $users) {}

    public function index(string $section='dashboard'): Response
    {
        $this->users->requireAdmin();
        $allowed=['dashboard','products','categories','orders','carts','coupons','users','articles','comments','contacts','faqs','presentation','company','services','pricing','media','settings'];
        if(!in_array($section,$allowed,true))throw new ApiException('Không tìm thấy màn hình quản trị.',404);
        $manifestPath=dirname(__DIR__,3).'/frontend/dist/.vite/manifest.json';
        if(!is_file($manifestPath))throw new ApiException('Chưa có bản build giao diện. Chạy npm run build rồi tải lại.',503);
        $manifest=json_decode(file_get_contents($manifestPath),true,64,JSON_THROW_ON_ERROR);
        $entry=$manifest['index.html']??null;
        if(!$entry||!is_string($entry['file']??null))throw new ApiException('Bản build giao diện không hợp lệ.',503);
        foreach([$entry['file'],...($entry['css']??[])] as $asset){
            if(!is_string($asset)||!preg_match('~^assets/[a-zA-Z0-9_-]+\.(js|css)$~D',$asset)||!is_file(dirname(__DIR__,3).'/frontend/dist/'.$asset))throw new ApiException('Bản build thiếu tài nguyên. Chạy npm run build rồi tải lại.',503);
        }
        $view=new View(dirname(__DIR__,3).'/frontend/resources/views');
        return new Response($view->render('admin/portal',['entry'=>$entry]),200,[
            'Content-Type'=>'text/html; charset=utf-8','Cache-Control'=>'no-store','X-Frame-Options'=>'DENY',
        ]);
    }

    public static function asset(string $name): Response
    {
        // Public build assets contain no session/data. Only files inside Vite's assets directory.
        if(!preg_match('/^[a-zA-Z0-9_-]+\.(js|css|woff2?|svg|png|webp)$/D',$name,$match))throw new ApiException('Không tìm thấy tài nguyên.',404);
        $path=dirname(__DIR__,3).'/frontend/dist/assets/'.$name;
        if(!is_file($path))throw new ApiException('Không tìm thấy tài nguyên.',404);
        $mime=match($match[1]){'js'=>'application/javascript','css'=>'text/css','woff'=>'font/woff','woff2'=>'font/woff2','svg'=>'image/svg+xml','png'=>'image/png',default=>'image/webp'};
        return new Response(file_get_contents($path),200,['Content-Type'=>$mime,'Cache-Control'=>'public, max-age=31536000, immutable']);
    }
}

<?php

declare(strict_types=1);

use App\Core\Database;
use App\Core\Response;
use App\Core\Router;
use App\Core\View;
use App\Modules\Product\Controllers\ProductController;
use App\Modules\Product\Repositories\ProductRepository;
use App\Modules\Product\Services\ProductQueryService;

$router = new Router();
$store = static function (): \App\Http\StoreController {
    \App\Core\Session::start();
    return new \App\Http\StoreController(new \App\Application(Database::connect(require dirname(__DIR__) . '/config/database.php')));
};
$router->get('/api/store', static fn () => $store()->snapshot());
$router->get('/api/store/list/{resource}', static fn (string $resource) => $store()->listing($resource));
$router->get('/api/store/item/{resource}/{id}', static fn (string $resource, string $id) => $store()->item($resource, $id));
$router->post('/api/store/{action}', static fn (string $action) => $store()->mutate($action));
$admin = static function (): \App\Http\AdminController {
    \App\Core\Session::start();
    $app=new \App\Application(Database::connect(require dirname(__DIR__).'/config/database.php'));
    return new \App\Http\AdminController($app->users);
};
$router->get('/api/admin',static fn()=>$admin()->index());
$router->get('/api/admin/{section}',static fn(string $section)=>$admin()->index($section));
$router->get('/admin',static fn()=>$admin()->index());
$router->get('/admin/{section}',static fn(string $section)=>$admin()->index($section));
$router->get('/admin-assets/{file}',static fn(string $file)=>\App\Http\AdminController::asset($file));
// Lazy wiring: unknown routes do not open a database connection.
$catalog = static function (): ProductController {
    $pdo = Database::connect(require dirname(__DIR__) . '/config/database.php');
    return new ProductController(
        new ProductQueryService(new ProductRepository($pdo)),
        new View(dirname(__DIR__, 2) . '/frontend/resources/views'),
        (new \App\Application($pdo))->site,
    );
};
$public=static function():\App\Http\PublicController{
    return new \App\Http\PublicController(new \App\Application(Database::connect(require dirname(__DIR__).'/config/database.php')),new View(dirname(__DIR__,2).'/frontend/resources/views'),new \App\Modules\Site\Services\SeoService());
};
foreach([...array_keys(\App\Http\PublicController::PAGES),'/login','/register','/regiester','/cart','/checkout','/account','/favorites']as$publicPath)$router->get($publicPath,static fn()=>$public()->show($publicPath,$_GET));
$router->get('/products/{slug}',static fn(string $slug)=>$public()->show('/products/'.$slug,$_GET));
$router->get('/product/{id}',static fn(string $id)=>$public()->show('/product/'.$id,$_GET));
$router->get('/order/{id}',static fn(string $id)=>$public()->show('/order/'.$id));
$router->get('/api/seo',static fn()=>$public()->metadata(\App\Support\Input::text($_GET,'route',2500,1)));
$router->get('/robots.txt',static fn()=>new Response("User-agent: *\nAllow: /\nDisallow: /api/\nAllow: /api/store$\nAllow: /api/seo\nAllow: /api/store/list/products\nAllow: /api/store/item/products/\nAllow: /api/store/list/articles\nAllow: /api/store/item/articles/\nAllow: /api/store/list/company\nAllow: /api/store/list/services\nAllow: /api/store/list/pricing\nAllow: /api/store/list/faqs\nAllow: /api/store/list/comments\nDisallow: /admin$\nDisallow: /admin/\nDisallow: /admin?\nDisallow: /uploads/avatars/\nSitemap: ".(new \App\Modules\Site\Services\SeoService())->url('/sitemap.xml')."\n",200,['Content-Type'=>'text/plain; charset=utf-8']));
$router->get('/sitemap.xml',static fn()=>$public()->sitemap());
$router->get('/sitemap/pages.xml',static fn()=>$public()->sitemap('pages'));
$router->get('/sitemap/products/{page}.xml',static fn(string $page)=>$public()->sitemap('products',$page));
$router->get('/sitemap/news/{page}.xml',static fn(string $page)=>$public()->sitemap('news',$page));
$router->get('/api/products', static fn () => $catalog()->index($_GET, true));
$router->get('/news/{id}',static fn(string $id)=>$public()->show('/news/'.$id,$_GET));
$router->get('/api/health', static function (): Response {
    $pdo = Database::connect(require dirname(__DIR__) . '/config/database.php');
    $applied = $pdo->query('SELECT version FROM schema_migrations')->fetchAll(PDO::FETCH_COLUMN);
    $expected = array_map('basename', glob(dirname(__DIR__) . '/database/migrations/*.sql'));
    $ready = array_diff($expected, $applied) === [];
    return Response::json(['database' => true, 'schemaReady' => $ready], $ready ? 200 : 503);
});
return $router;

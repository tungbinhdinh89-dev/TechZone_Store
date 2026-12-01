<?php
declare(strict_types=1);
use App\Core\Database;
use App\Core\Environment;
use App\Core\Session;
use App\Core\ApiException;
use App\Modules\User\Repositories\UserRepository;
use App\Application;
require __DIR__.'/bootstrap.php';Environment::load(dirname(__DIR__).'/.env');
$config=require dirname(__DIR__).'/config/database.php';
if(!str_ends_with($config['database'],'_test'))throw new RuntimeException('Workers require _test DB.');
$pdo=Database::connect($config);$user=(new UserRepository($pdo))->find((int)$argv[2]);Session::start();Session::signIn((int)$argv[2]);$_SESSION['credential_version']=hash('sha256',$user['password_hash']);
$app=new Application($pdo);
try{
    if($argv[1]==='checkout')$app->orders->checkout(['idempotencyKey'=>bin2hex(random_bytes(24)),'name'=>'Cart test buyer','phone'=>'0900000000','address'=>'Cart test address 123','coupon'=>'','note'=>'']);
    elseif($argv[1]==='change')$app->cart->change(['productId'=>$argv[3],'quantity'=>2]);
    else $app->cart->processing(['id'=>$argv[3],'status'=>$argv[4],'version'=>$argv[5]]);
    echo json_encode(['ok'=>true]);
}catch(ApiException $error){echo json_encode(['ok'=>false,'status'=>$error->status]);}

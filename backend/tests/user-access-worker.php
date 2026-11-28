<?php
declare(strict_types=1);
use App\Core\Database;
use App\Core\Environment;
use App\Core\Session;
use App\Core\ApiException;
use App\Modules\User\Repositories\UserRepository;
use App\Application;
require __DIR__.'/bootstrap.php';
Environment::load(dirname(__DIR__).'/.env');
$config=require dirname(__DIR__).'/config/database.php';
if(!str_ends_with($config['database'],'_test'))throw new RuntimeException('Workers require _test DB.');
$pdo=Database::connect($config);
$actor=(new UserRepository($pdo))->find((int)$argv[1]);
Session::start();Session::signIn((int)$argv[1]);
$_SESSION['credential_version']=hash('sha256',$actor['password_hash']);
try{(new Application($pdo))->users->delete((int)$argv[2]);echo json_encode(['ok'=>true]);}
catch(ApiException $e){echo json_encode(['ok'=>false,'status'=>$e->status]);}

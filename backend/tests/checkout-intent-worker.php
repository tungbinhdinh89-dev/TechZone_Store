<?php
declare(strict_types=1);
use App\Application;
use App\Core\ApiException;
use App\Core\Database;
use App\Core\Environment;
use App\Core\Session;
require __DIR__.'/bootstrap.php';
Environment::load(dirname(__DIR__).'/.env');
$config=require dirname(__DIR__).'/config/database.php';
if(!str_ends_with($config['database'],'_test'))throw new RuntimeException('Separate _test DB required.');
$pdo=Database::connect($config);Session::start();Session::signIn((int)$argv[1]);
$query=$pdo->prepare('SELECT password_hash FROM users WHERE id=?');$query->execute([(int)$argv[1]]);
$_SESSION['credential_version']=hash('sha256',(string)$query->fetchColumn());
$data=json_decode(base64_decode($argv[3]),true,512,JSON_THROW_ON_ERROR);
echo "READY\n";flush();fgets(STDIN);
try{echo json_encode(['status'=>200,'id'=>(new Application($pdo))->orders->checkout($data,$argv[2]==='buy-now')]);}
catch(ApiException $error){echo json_encode(['status'=>$error->status,'errors'=>$error->errors]);}

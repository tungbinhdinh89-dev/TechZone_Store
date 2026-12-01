<?php
declare(strict_types=1);
use App\Core\Database;
use App\Core\Environment;
use App\Core\Migrator;
use App\Application;
use App\Modules\User\Repositories\UserRepository;
require __DIR__.'/bootstrap.php';
Environment::load(dirname(__DIR__).'/.env');
$config=require dirname(__DIR__).'/config/database.php';
if(!str_ends_with($config['database'],'_test'))throw new RuntimeException('HTTP fixtures require a test database.');
$token=$argv[2]??'';
if(!preg_match('/^[a-f0-9]{16}$/D',$token))throw new RuntimeException('Invalid fixture token.');
$pdo=Database::connect($config);$app=new Application($pdo);
$prefix='it-'.$token.'-';
if(($argv[1]??'')==='editorial-migration-replay'){
    $pdo->exec(file_get_contents(dirname(__DIR__).'/database/migrations/015_editorial_presentation.sql'));
    echo 'Editorial migration replayed.';
}elseif(($argv[1]??'')==='seo-future'){
    $query=$pdo->prepare('UPDATE articles SET published_at=? WHERE title=? AND author_id IN (SELECT id FROM users WHERE email=?)');$query->execute(['2099-01-01 00:00:00',$prefix.'future',$prefix.'admin@example.invalid']);echo 'Future fixture ready.';
}elseif(($argv[1]??'')==='validation-digest'){
    $rows=[];
    foreach(['users','products','product_images','categories','articles','comments','contacts','newsletter_subscribers','faqs','services','pages','site_settings','site_media','orders','order_items','carts','cart_items'] as $table) {
        $data=$pdo->query('SELECT * FROM '.$table)->fetchAll();
        $encoded=array_map(static fn($row)=>json_encode($row,JSON_THROW_ON_ERROR),$data);sort($encoded);$rows[$table]=$encoded;
    }
    echo hash('sha256',json_encode($rows,JSON_THROW_ON_ERROR));
}elseif(($argv[1]??'')==='avatar-images'){
    $result=[];
    foreach(['png','jpg','webp','wide'] as $format){
        $image=imagecreatetruecolor($format==='wide'?2049:2,2);
        ob_start();
        match($format){'jpg'=>imagejpeg($image), 'webp'=>imagewebp($image), default=>imagepng($image)};
        $result[$format]=base64_encode(ob_get_clean());imagedestroy($image);
    }
    echo json_encode($result,JSON_THROW_ON_ERROR);
}elseif(($argv[1]??'')==='setup'){
    (new Migrator($pdo,dirname(__DIR__).'/database/migrations'))->run();
    $users=new UserRepository($pdo);
    $seedUser=$users->byEmail('seed-owner@example.invalid');
    $seedOwner=$seedUser?(int)$seedUser['id']:$users->create('Test seed owner','seed-owner@example.invalid',password_hash(bin2hex(random_bytes(24)),PASSWORD_DEFAULT),'admin');
    $seed=require dirname(__DIR__).'/database/seeders/store.php';$seed($pdo,$seedOwner);
    $password=bin2hex(random_bytes(16)).'Aa9!';$email=$prefix.'admin@example.invalid';
    $admin=$users->create('Integration administrator',$email,password_hash($password,PASSWORD_DEFAULT),'admin');
    $name=$prefix.'product';
    $app->catalog->save(['id'=>'','name'=>$name,'brand'=>'Integration','category'=>$app->catalog->categories()[0]['id'],'price'=>'100000.00','oldPrice'=>'120000.00','stock'=>5,'image'=>'/assets/images/cpu-intel.webp','specs'=>['Integration fixture'],'featured'=>true]);
    $product=$app->catalog->listing(['q'=>$name])['items'][0];
    echo json_encode(['email'=>$email,'password'=>$password,'adminId'=>$admin,'product'=>$product,'shipping'=>$app->site->shipping()],JSON_THROW_ON_ERROR);
}elseif(($argv[1]??'')==='presentation-backup'){
    $keys=array_keys(\App\Modules\Site\Services\PresentationFields::LIMITS);
    $query=$pdo->prepare('SELECT setting_key,title,setting_value,status FROM site_settings WHERE setting_key IN ('.implode(',',array_fill(0,count($keys),'?')).')');$query->execute($keys);
    echo json_encode($query->fetchAll(),JSON_THROW_ON_ERROR);
}elseif(($argv[1]??'')==='presentation-restore'){
    $rows=json_decode(file_get_contents('php://stdin'),true,64,JSON_THROW_ON_ERROR);
    $keys=array_keys(\App\Modules\Site\Services\PresentationFields::LIMITS);
    $pdo->beginTransaction();
    try{
        $pdo->prepare('DELETE FROM site_settings WHERE setting_key IN ('.implode(',',array_fill(0,count($keys),'?')).')')->execute($keys);
        $insert=$pdo->prepare('INSERT INTO site_settings(setting_key,title,setting_value,status) VALUES(?,?,?,?)');
        foreach($rows as $row){if(!in_array($row['setting_key'],$keys,true))throw new RuntimeException('Invalid restore key.');$insert->execute([$row['setting_key'],$row['title'],$row['setting_value'],$row['status']]);}
        $pdo->commit();
    }catch(Throwable $error){$pdo->rollBack();throw $error;}
}elseif(($argv[1]??'')==='presentation-fail-on'){
    $pdo->exec('DROP TRIGGER IF EXISTS presentation_fail_'.$token);
    $pdo->exec("CREATE TRIGGER presentation_fail_$token BEFORE UPDATE ON site_settings FOR EACH ROW BEGIN IF NEW.setting_key='hero-title' AND NEW.setting_value='force-failure-$token' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Presentation test failure'; END IF; END");
}elseif(($argv[1]??'')==='article-metadata'){
    $query=$pdo->prepare('SELECT a.summary,a.keywords,a.seo_title,a.meta_description,a.slug,a.published_at FROM articles a JOIN users u ON u.id=a.author_id WHERE u.email=? ORDER BY a.id');$query->execute([$prefix.'admin@example.invalid']);
    echo json_encode($query->fetchAll(),JSON_THROW_ON_ERROR);
}elseif(($argv[1]??'')==='member-orders'){
    $orders=$pdo->prepare('SELECT o.* FROM orders o JOIN users u ON u.id=o.user_id WHERE u.email LIKE ? ORDER BY o.id');$orders->execute([$prefix.'member%@example.invalid']);
    $items=$pdo->prepare('SELECT i.* FROM order_items i JOIN orders o ON o.id=i.order_id JOIN users u ON u.id=o.user_id WHERE u.email LIKE ? ORDER BY i.id');$items->execute([$prefix.'member%@example.invalid']);
    echo json_encode(['orders'=>$orders->fetchAll(),'items'=>$items->fetchAll()],JSON_THROW_ON_ERROR);
}elseif(($argv[1]??'')==='member-race-setup'){
    $users=new UserRepository($pdo);$ids=[];
    foreach([1,2] as $i)$ids[]=$users->create('Race admin',$prefix.'race'.$i.'@example.invalid',password_hash(bin2hex(random_bytes(24)),PASSWORD_DEFAULT),'admin');
    echo json_encode($ids,JSON_THROW_ON_ERROR);
}elseif(($argv[1]??'')==='member-race-result'){
    $query=$pdo->prepare("SELECT COUNT(*) FROM users WHERE email LIKE ? AND status='active' AND role='admin'");$query->execute([$prefix.'race%@example.invalid']);echo $query->fetchColumn();
}elseif(in_array($argv[1]??'',['avatar-fail-on','avatar-fail-off'],true)){
    $pdo->exec('DROP TRIGGER IF EXISTS avatar_fail_'.$token);
    if ($argv[1]==='avatar-fail-on') $pdo->exec("CREATE TRIGGER avatar_fail_$token BEFORE UPDATE ON users FOR EACH ROW BEGIN IF NEW.email = '{$prefix}member@example.invalid' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Avatar test write failure'; END IF; END");
}elseif(in_array($argv[1]??'',['checkout-fail-on','checkout-fail-off'],true)){
    $pdo->exec('DROP TRIGGER IF EXISTS checkout_fail_'.$token);
    if($argv[1]==='checkout-fail-on')$pdo->exec("CREATE TRIGGER checkout_fail_$token BEFORE UPDATE ON checkout_intents FOR EACH ROW BEGIN IF NEW.user_id IN (SELECT id FROM users WHERE email LIKE '{$prefix}%@example.invalid') THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Checkout fixture failure'; END IF; END");
}elseif(in_array($argv[1]??'',['quote-coupon-on','quote-coupon-change','quote-coupon-off'],true)){
    $code='Q'.strtoupper($token);
    $pdo->prepare('INSERT INTO coupons(code,basis_points,max_discount,active) VALUES(?,1000,50000,1) ON DUPLICATE KEY UPDATE active=1,basis_points=1000')->execute([$code]);
    if($argv[1]==='quote-coupon-change')$pdo->prepare('UPDATE coupons SET basis_points=2000 WHERE code=?')->execute([$code]);
    if($argv[1]==='quote-coupon-off')$pdo->prepare('UPDATE coupons SET active=0 WHERE code=?')->execute([$code]);
    echo $code;
}elseif(($argv[1]??'')==='checkout-state'){
    $query=$pdo->prepare('SELECT COUNT(*) FROM checkout_intents WHERE user_id IN (SELECT id FROM users WHERE email LIKE ?)');$query->execute([$prefix.'%@example.invalid']);
    echo json_encode(['intents'=>(int)$query->fetchColumn()]);
}elseif(($argv[1]??'')==='cleanup'){
    $pdo->prepare('DELETE FROM coupons WHERE code=?')->execute(['Q'.strtoupper($token)]);
    $pdo->exec('DROP TRIGGER IF EXISTS checkout_fail_'.$token);
    $pdo->exec('DROP TRIGGER IF EXISTS presentation_fail_'.$token);
    $pdo->exec('DROP TRIGGER IF EXISTS avatar_fail_'.$token);
    $q=$pdo->prepare('SELECT id FROM users WHERE email LIKE ?');$q->execute([$prefix.'%@example.invalid']);$ids=$q->fetchAll(PDO::FETCH_COLUMN);
    if($ids!==[]){
        $marks=implode(',',array_fill(0,count($ids),'?'));
        $avatars=$pdo->prepare('SELECT avatar_path FROM users WHERE id IN ('.$marks.')');$avatars->execute($ids);
        foreach($avatars->fetchAll(PDO::FETCH_COLUMN) as $path) \App\Support\Uploader::deleteAvatar($path ?: null);
        $pdo->prepare('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id IN ('.$marks.'))')->execute($ids);
        $pdo->prepare('DELETE FROM checkout_intents WHERE user_id IN ('.$marks.')')->execute($ids);
        $pdo->prepare('DELETE FROM orders WHERE user_id IN ('.$marks.')')->execute($ids);
        $pdo->prepare('DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id IN ('.$marks.'))')->execute($ids);
        $pdo->prepare('DELETE FROM carts WHERE user_id IN ('.$marks.')')->execute($ids);
        $pdo->prepare('DELETE FROM comments WHERE user_id IN ('.$marks.')')->execute($ids);
        $pdo->prepare('DELETE FROM articles WHERE author_id IN ('.$marks.')')->execute($ids);
        $files=$pdo->prepare('SELECT file_path FROM site_media WHERE uploaded_by IN ('.$marks.')');$files->execute($ids);
        foreach($files->fetchAll(PDO::FETCH_COLUMN)as$path){
            if(preg_match('~^/uploads/site/[a-f0-9]{32}\.(jpg|png|webp)$~D',$path)){
                $file=dirname(__DIR__).'/public'.$path;if(is_file($file))unlink($file);
            }
        }
        $pdo->prepare('DELETE FROM site_media WHERE uploaded_by IN ('.$marks.')')->execute($ids);
        $pdo->prepare('DELETE FROM users WHERE id IN ('.$marks.')')->execute($ids);
    }
    $pdo->prepare('DELETE FROM product_images WHERE product_id IN (SELECT id FROM products WHERE name LIKE ?)')->execute([$prefix.'%']);
    $pdo->prepare('DELETE FROM products WHERE name LIKE ?')->execute([$prefix.'%']);
    $pdo->prepare('DELETE FROM categories WHERE name LIKE ?')->execute([$prefix.'%']);
    $pdo->prepare('DELETE FROM faqs WHERE question LIKE ?')->execute([$prefix.'%']);
    $pdo->prepare('DELETE FROM contacts WHERE email LIKE ?')->execute([$prefix.'%@example.invalid']);
    $pdo->prepare('DELETE FROM newsletter_subscribers WHERE email LIKE ?')->execute([$prefix.'%@example.invalid']);
    $pdo->prepare('DELETE FROM pages WHERE title LIKE ?')->execute([$prefix.'%']);
    $pdo->prepare('DELETE FROM services WHERE name LIKE ?')->execute([$prefix.'%']);
    $pdo->prepare('DELETE FROM site_settings WHERE title LIKE ?')->execute([$prefix.'%']);
    echo 'Test fixtures cleaned.';
}

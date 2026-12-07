<?php
declare(strict_types=1);
// Explicitly requested demo data; additive and repeatable, never resets existing rows.
require dirname(__DIR__, 2) . '/bootstrap.php';
$pdo = App\Core\Database::connect(require dirname(__DIR__, 2) . '/config/database.php');
$data = json_decode(file_get_contents(__DIR__ . '/store-content.json'), true, 512, JSON_THROW_ON_ERROR);
$password = getenv('DEMO_SEED_PASSWORD');
if (!$password || strlen($password) < 12) throw new RuntimeException('Set DEMO_SEED_PASSWORD (at least 12 characters).');
$pdo->beginTransaction();
try {
    $user = $pdo->prepare("INSERT INTO users(full_name,email,password_hash,role,status) VALUES(?,?,?,'member','active') ON DUPLICATE KEY UPDATE id=id");
    for ($i=1; $i<=10; $i++) $user->execute([sprintf('Thanh vien demo %02d',$i),sprintf('member%02d@demo.techzone.test',$i),password_hash($password,PASSWORD_DEFAULT)]);
    $cat = $pdo->prepare("INSERT INTO categories(name,slug,status,sort_order) VALUES(?,?,'active',?) ON DUPLICATE KEY UPDATE id=id");
    $ids=[];
    foreach ($data['categories'] as $i=>$c) {
        $cat->execute([$c['name'],$c['id'],$i]);
        $q=$pdo->prepare('SELECT id FROM categories WHERE slug=?'); $q->execute([$c['id']]); $ids[$c['id']]=$q->fetchColumn();
    }
    $insert=$pdo->prepare("INSERT INTO products(category_id,sku,name,slug,brand,price,stock,description,specifications,featured,status,old_price) VALUES(?,?,?,?,?,?,?,?,?,?,'active',?)");
    $exists=$pdo->prepare('SELECT id FROM products WHERE sku=?');
    $image=$pdo->prepare('INSERT INTO product_images(product_id,file_path,alt_text,is_primary) VALUES(?,?,?,1)');
    for($i=0;$i<200;$i++) {
        $p=$data['products'][$i%count($data['products'])];
        $sku=sprintf('TZ-DEMO200-%03d',$i+1); $exists->execute([$sku]); if($exists->fetchColumn()) continue;
        $batch=intdiv($i,count($data['products']))+1;
        $name=$p['name'].' - Demo '.$batch;
        $insert->execute([$ids[$p['category']],$sku,$name,strtolower($sku),$p['brand'],(string)$p['price'],10+($i%41),$p['description']??$name,implode("\n",$p['specs']),(int)($i%10===0),(string)$p['oldPrice']]);
        $image->execute([(int)$pdo->lastInsertId(),'/assets'.$p['image'],$name]);
    }
    $n=(int)$pdo->query("SELECT COUNT(*) FROM products WHERE sku LIKE 'TZ-DEMO200-%'")->fetchColumn();
    $u=(int)$pdo->query("SELECT COUNT(*) FROM users WHERE email REGEXP '^member[0-9]{2}@demo[.]techzone[.]test$'")->fetchColumn();
    if($n!==200 || $u!==10) throw new RuntimeException('Seed count mismatch.');
    $pdo->commit();
    echo "Seed verified: $u demo members, $n demo products. Existing rows preserved.\n";
    $rows=$pdo->query("SELECT c.name,COUNT(*) AS products FROM products p JOIN categories c ON c.id=p.category_id WHERE p.sku LIKE 'TZ-DEMO200-%' GROUP BY c.id,c.name")->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($rows,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT).PHP_EOL;
} catch (Throwable $e) { if($pdo->inTransaction()) $pdo->rollBack(); throw $e; }

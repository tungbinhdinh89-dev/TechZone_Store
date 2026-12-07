<?php use App\Core\View; use App\Http\PublicController; $e=View::escape(...); ?>
<!doctype html>
<html lang="vi">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $e($meta['title']) ?></title>
<meta name="description" content="<?= $e($meta['description']) ?>">
<meta name="robots" content="<?= $e($meta['robots']) ?>">
<?php if($meta['keywords']!==''): ?><meta name="keywords" content="<?= $e($meta['keywords']) ?>"><?php endif; ?>
<?php if($meta['canonical']): ?><link rel="canonical" href="<?= $e($meta['canonical']) ?>"><meta property="og:url" content="<?= $e($meta['canonical']) ?>"><?php endif; ?>
<meta property="og:title" content="<?= $e($meta['title']) ?>"><meta property="og:description" content="<?= $e($meta['description']) ?>">
<meta property="og:type" content="<?= $mode==='article'?'article':'website' ?>">
<link rel="icon" href="/assets/favicon.svg"><link id="server-styles" rel="stylesheet" href="/assets/catalog.css">
<?php foreach($bundle['css']??[]as$css): ?><link rel="stylesheet" href="/admin-assets/<?= $e(basename($css)) ?>"><?php endforeach; ?>
</head>
<body>
<div id="root" data-store-route="<?= $e($route) ?>">
<a class="skip-link" href="#main">Đến nội dung chính</a>
<header class="header"><div class="container"><a class="brand" href="/"><?php if($presentation['brand-logo']): ?><img src="<?= $e($presentation['brand-logo']) ?>" alt="" width="36" height="36"><?php endif; ?><?= $e($presentation['brand-name']?:'TechZone') ?></a>
<nav aria-label="Điều hướng chính"><?php foreach(PublicController::PAGES as$url=>$label): ?><a href="<?= $e($url) ?>"><?= $e($label) ?></a> <?php endforeach; ?></nav></div></header>
<main id="main" class="container"><?= $content ?></main>
<footer class="container"><p><?= $e($presentation['brand-name']?:'TechZone') ?></p>
<?php foreach(['setting-phone','setting-email','setting-address','setting-hours']as$key): if($presentation[$key]!==''): ?><p><?= $e($presentation[$key]) ?></p><?php endif; endforeach; ?>
<a href="/policies">Điều khoản và quyền riêng tư</a><p>© <?= date('Y') ?> Copyright by Nguyễn Thanh Tùng.</p></footer>
</div>
<?php if($bundle): ?><script type="module" src="/admin-assets/<?= $e(basename($bundle['file'])) ?>"></script><?php endif; ?>
</body>
</html>

<?php use App\Core\View; ?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= View::escape($title) ?></title>
    <meta name="description" content="<?= View::escape($description) ?>">
    <?php if (!empty($keywords)): ?><meta name="keywords" content="<?= View::escape($keywords) ?>"><?php endif; ?>
    <link rel="icon" href="/assets/favicon.svg">
    <link rel="stylesheet" href="/assets/catalog.css">
</head>
<body>
    <a class="skip-link" href="#main">Đến nội dung chính</a>
    <header class="header"><div class="container header-inner">
        <a class="brand" href="/">
            <?php if (!empty($presentation['brand-logo'])): ?><img src="<?= View::escape($presentation['brand-logo']) ?>" alt="" width="36" height="36"><?php endif; ?>
            <?= View::escape($presentation['brand-name'] ?? 'Thương hiệu') ?>
        </a>
        <nav aria-label="Điều hướng chính"><a href="/products">Sản phẩm</a></nav>
    </div></header>
    <main class="container" id="main"><?= $content ?></main>
    <footer class="container">
        <?= View::escape($presentation['brand-name'] ?? 'Thương hiệu') ?>
        <?php foreach (['setting-phone','setting-email','setting-address','setting-hours'] as $key): ?>
            <?php if (!empty($presentation[$key])): ?><p><?= View::escape($presentation[$key]) ?></p><?php endif; ?>
        <?php endforeach; ?>
    <p>© <?= date('Y') ?> Copyright by Nguyễn Thanh Tùng.</p></footer>
    <script type="module" src="/assets/catalog.js"></script>
</body>
</html>

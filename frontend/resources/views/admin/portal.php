<?php use App\Core\View; ?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <title>TechZone Admin</title>
    <?php foreach($entry['css']??[] as $css): ?>
    <link rel="stylesheet" href="/admin-assets/<?= View::escape(basename($css)) ?>">
    <?php endforeach; ?>
</head>
<body>
    <div id="root"></div>
    <noscript>Trang quản trị cần bật JavaScript. <a href="/products">Về danh mục sản phẩm</a>.</noscript>
    <script type="module" src="/admin-assets/<?= View::escape(basename($entry['file'])) ?>"></script>
</body>
</html>

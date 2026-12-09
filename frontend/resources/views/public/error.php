<?php use App\Core\View; ?>
<section class="intro" style="max-width:520px;margin:48px auto;padding:36px 28px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;text-align:center;">
    <h1 style="margin:0 0 12px;font-size:24px;color:#111b30;"><?= View::escape($message) ?></h1>
    <p style="margin:0 0 24px;color:#475467;">Trang bạn yêu cầu hiện không khả dụng hoặc không có quyền truy cập.</p>
    <p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:0;">
        <a href="/" style="display:inline-flex;align-items:center;padding:10px 18px;border-radius:10px;background:#2455d9;color:#fff;text-decoration:none;font-weight:600;">Quay về trang chủ</a>
        <a href="/products" style="display:inline-flex;align-items:center;padding:10px 18px;border-radius:10px;background:#fff;color:#111b30;border:1px solid #d0d5dd;text-decoration:none;font-weight:600;">Xem sản phẩm</a>
    </p>
</section>

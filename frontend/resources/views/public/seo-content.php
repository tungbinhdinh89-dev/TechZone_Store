<?php use App\Core\View; $e=View::escape(...); ?>
<h1><?= $e($heading) ?></h1>
<?php if($intro!==''): ?><p><?= nl2br($e($intro)) ?></p><?php endif; ?>
<?php if(in_array($mode,['services','pricing','news','faq'],true)): ?><form method="get" action="<?= $e($pagePath) ?>"><label for="seo-q">Tìm nội dung</label><input id="seo-q" name="q" maxlength="100" value="<?= $e($query['q']??'') ?>"><?php if(isset($query['section'])): ?><input type="hidden" name="section" value="<?= $e($query['section']) ?>"><?php endif; ?><button type="submit">Tìm kiếm</button></form><?php endif; ?>
<?php if($mode==='home'): ?>
<?php if($presentation['hero-image']): ?><img src="<?= $e($presentation['hero-image']) ?>" alt="<?= $e($heading) ?>" width="500" height="350"><?php endif; ?>
<?php if($presentation['hero-cta-url']&&$presentation['hero-cta-label']): ?><p><a href="<?= $e($presentation['hero-cta-url']) ?>"><?= $e($presentation['hero-cta-label']) ?></a></p><?php endif; ?>
<?php foreach(['gpu','monitor']as$kind): $key='promo-'.$kind.'-';if($presentation[$key.'enabled']!=='1')continue; ?>
<section><h2><?= $e($presentation[$key.'title']) ?></h2><p><?= $e($presentation[$key.'description']) ?></p>
<?php if($presentation[$key.'image']): ?><img src="<?= $e($presentation[$key.'image']) ?>" alt="<?= $e($presentation[$key.'image-alt']) ?>" width="240" height="180"><?php endif; ?>
<?php if($presentation[$key.'cta-url']&&$presentation[$key.'cta-label']): ?><a href="<?= $e($presentation[$key.'cta-url']) ?>"><?= $e($presentation[$key.'cta-label']) ?></a><?php endif; ?></section><?php endforeach; ?>
<h2>Sản phẩm nổi bật</h2>
<?php endif; ?>
<?php if(in_array($mode,['home','products'],true)): ?>
<nav aria-label="Danh mục sản phẩm"><?php foreach($categories as$category): ?><a href="/products?category=<?= $e(rawurlencode($category['id'])) ?>"><?= $e($category['name']) ?></a> <?php endforeach; ?></nav>
<?php if($mode==='products'): ?><form method="get" action="/products"><label for="seo-q">Tìm sản phẩm</label><input id="seo-q" name="q" value="<?= $e($query['q']??'') ?>" maxlength="100">
<?php foreach($query as$key=>$value): if(in_array($key,['q','page'],true))continue; ?><input type="hidden" name="<?= $e($key) ?>" value="<?= $e($value) ?>"><?php endforeach; ?><button type="submit">Tìm kiếm</button></form><?php endif; ?>
<div class="product-grid"><?php foreach($items as$item): ?><article class="product-card"><a href="/products/<?= $e(rawurlencode($item['slug'])) ?>">
<?php if($item['image']): ?><img src="<?= $e($item['image']) ?>" alt="<?= $e($item['name']) ?>" width="360" height="250" loading="lazy"><?php endif; ?>
<h2><?= $e($item['name']) ?></h2></a><p><?= $e($item['brand']) ?></p><p><?= $e(number_format((float)$item['price'],0,',','.')) ?> ₫</p><p><?= $item['stock']>0?'Còn hàng':'Tạm hết hàng' ?></p></article><?php endforeach; ?></div>
<?php if(!$items): ?><p>Không tìm thấy sản phẩm phù hợp.</p><?php endif; ?>
<?php else: foreach($items as$item): ?>
<article><h2><?php if($mode==='news'): ?><a href="/news/<?= $e($item['id']) ?>"><?= $e($item['title']) ?></a><?php else: ?><?= $e($item['title']) ?><?php endif; ?></h2>
<?php if($item['image']): ?><img src="<?= $e($item['image']) ?>" alt="<?= $e($item['title']) ?>" width="360" height="250" loading="lazy"><?php endif; ?>
<div><?= nl2br($e($mode==='news'?($item['summary']?:mb_substr($item['body'],0,200)):$item['body'])) ?></div>
<?php if(in_array($mode,['services','pricing'],true)): ?><p><?= $e($item['extra']) ?></p><a href="/contact">Liên hệ tư vấn dịch vụ</a><?php endif; ?></article>
<?php endforeach; if(in_array($mode,['services','pricing','news','faq'],true)&&!$items): ?><p>Không có nội dung phù hợp với bộ lọc.</p><?php endif; endif; ?>
<?php if($pagination): $pageUrl=static function(int $n)use($query,$pagePath):string{$q=$query;if($n>1)$q['page']=$n;else unset($q['page']);return $pagePath.($q?'?'.http_build_query($q,'','&',PHP_QUERY_RFC3986):'');}; ?>
<nav class="pagination" aria-label="Phân trang"><?php if($pagination['page']>1): ?><a rel="prev" href="<?= $e($pageUrl($pagination['page']-1)) ?>">Trang trước</a><?php endif; ?>
<span>Trang <?= $e((string)$pagination['page']) ?> / <?= $e((string)$pagination['totalPages']) ?></span>
<?php if($pagination['page']<$pagination['totalPages']): ?><a rel="next" href="<?= $e($pageUrl($pagination['page']+1)) ?>">Trang sau</a><?php endif; ?></nav><?php endif; ?>
<?php if($mode==='error'): ?><p><a href="/">Về trang chủ</a></p><?php endif; ?>
<?php if($mode==='home'&&$presentation['build-banner-enabled']==='1'): ?>
<section class="build-banner" aria-label="Tư vấn cấu hình">
<?php if($presentation['build-banner-eyebrow']): ?><p><?= $e($presentation['build-banner-eyebrow']) ?></p><?php endif; ?>
<?php if($presentation['build-banner-title']): ?><h2><?= $e($presentation['build-banner-title']) ?></h2><?php endif; ?>
<?php if($presentation['build-banner-description']): ?><p><?= $e($presentation['build-banner-description']) ?></p><?php endif; ?>
<?php if($presentation['build-banner-cta-label']&&$presentation['build-banner-cta-url']): ?><a href="<?= $e($presentation['build-banner-cta-url']) ?>"><?= $e($presentation['build-banner-cta-label']) ?></a><?php endif; ?>
</section><?php endif; ?>
<?php if($pagePath==='/about'&&$mode!=='error'): foreach([1,2,3]as$slot): $key='about-value-'.$slot.'-';if($presentation[$key.'enabled']!=='1'||(!$presentation[$key.'title']&&!$presentation[$key.'description']))continue; ?>
<div class="value-card">
<?php if($presentation[$key.'title']): ?><h2><?= $e($presentation[$key.'title']) ?></h2><?php endif; ?>
<?php if($presentation[$key.'description']): ?><p><?= $e($presentation[$key.'description']) ?></p><?php endif; ?>
</div><?php endforeach; endif; ?>
<?php if($pagePath==='/policies'&&$mode!=='error'): ?>
<section><h2>Giao hàng &amp; thanh toán</h2><p>Giao hàng toàn quốc, thanh toán COD. Phí giao hàng mặc định <?= $e(number_format((float)$shipping['fee'],0,',','.')) ?> ₫, miễn phí cho giá trị sau giảm giá từ <?= $e(number_format((float)$shipping['freeFrom'],0,',','.')) ?> ₫. Phí chính xác hiển thị tại bước thanh toán.</p></section>
<section><h2>Bảo hành &amp; đổi trả</h2><p>Sản phẩm được bảo hành theo chính sách của hãng. Hỗ trợ đổi sản phẩm lỗi kỹ thuật trong 7 ngày sau khi kiểm tra. Vui lòng giữ hóa đơn, tem và số serial. Không áp dụng cho sản phẩm hư hỏng do tác động vật lý, vào nước hoặc sửa chữa trái phép.</p></section>
<section><h2>Hủy đơn hàng</h2><p>Vui lòng liên hệ cửa hàng khi cần hủy đơn. Quản trị viên xác nhận hủy trước khi giao hàng. Đơn đã giao cho vận chuyển cần liên hệ hỗ trợ. Hủy đơn hợp lệ hoàn lại tồn kho đúng một lần.</p></section>
<section><h2>Quyền riêng tư</h2><p>Thông tin tài khoản, đơn hàng và liên hệ được lưu để cung cấp dịch vụ. Mật khẩu được băm; phiên đăng nhập được bảo vệ bằng cookie. Liên hệ cửa hàng để được hỗ trợ về dữ liệu cá nhân.</p></section>
<?php endif; ?>

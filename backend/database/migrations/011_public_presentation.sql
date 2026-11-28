INSERT INTO site_settings (setting_key,title,setting_value,status) VALUES
('brand-name','Tên thương hiệu','TechZone','published'),
('brand-logo','Logo','/assets/favicon.svg','published'),
('setting-phone','Hotline','1800 6868','published'),
('setting-email','Email liên hệ','hello@techzone.vn','published'),
('setting-hours','Giờ làm việc','08:30 – 21:00, Thứ 2 – Chủ nhật','published'),
('home-intro','Giới thiệu trang chủ','Đồng hành cùng mọi đam mê của bạn','published'),
('hero-eyebrow','Nhãn banner','PC GAMING THẾ HỆ MỚI','published'),
('hero-title','Tiêu đề banner','Hiệu năng đỉnh cao. Bứt phá mọi giới hạn.','published'),
('hero-description','Mô tả banner','Cấu hình mạnh mẽ. Thiết kế ấn tượng. Sẵn sàng cho mọi trận đấu.','published'),
('hero-image','Ảnh banner','/assets/images/hero-pc.webp','published'),
('hero-cta-label','Nhãn CTA','Khám phá ngay','published'),
('hero-cta-url','Đường dẫn CTA','/products?category=pc','published'),
('about-title','Tiêu đề giới thiệu','Công nghệ cho mọi đam mê','published'),
('about-intro','Mô tả giới thiệu','Chúng tôi tin rằng mỗi cấu hình đều bắt đầu từ một câu chuyện.','published'),
('about-image','Ảnh giới thiệu','/assets/images/pc-gaming.webp','published')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO site_settings (setting_key,title,setting_value,status)
SELECT 'setting-address','Địa chỉ',COALESCE((SELECT extra FROM pages WHERE status='published' AND extra<>'' ORDER BY id LIMIT 1),''),'published'
ON DUPLICATE KEY UPDATE id=id;

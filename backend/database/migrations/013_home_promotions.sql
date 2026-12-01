-- Add editable home promotion content without overwriting existing settings.
INSERT INTO site_settings (setting_key,title,setting_value,status) VALUES
('promo-gpu-enabled','Hiển thị thẻ GPU','1','published'),
('promo-gpu-title','Tiêu đề thẻ GPU',CONCAT('Đồ họa vượt trội.',CHAR(10),'Trải nghiệm khác biệt.'),'published'),
('promo-gpu-description','Chữ phụ thẻ GPU','NVIDIA GEFORCE RTX 40 SERIES','published'),
('promo-gpu-image','Ảnh thẻ GPU','/assets/images/gpu-asus.webp','published'),
('promo-gpu-image-alt','Alt ảnh thẻ GPU','Card đồ họa GeForce RTX','published'),
('promo-gpu-cta-label','Nhãn CTA thẻ GPU','Khám phá ngay','published'),
('promo-gpu-cta-url','Đích CTA thẻ GPU','/products?category=gpu','published'),
('promo-monitor-enabled','Hiển thị thẻ màn hình','1','published'),
('promo-monitor-title','Tiêu đề thẻ màn hình',CONCAT('Mượt từng chuyển động.',CHAR(10),'Sắc từng chi tiết.'),'published'),
('promo-monitor-description','Chữ phụ thẻ màn hình','MÀN HÌNH GAMING','published'),
('promo-monitor-image','Ảnh thẻ màn hình','/assets/images/monitor-asus.webp','published'),
('promo-monitor-image-alt','Alt ảnh thẻ màn hình','Màn hình gaming ASUS TUF','published'),
('promo-monitor-cta-label','Nhãn CTA thẻ màn hình','Nâng cấp ngay','published'),
('promo-monitor-cta-url','Đích CTA thẻ màn hình','/products?category=monitor','published')
ON DUPLICATE KEY UPDATE id=id;

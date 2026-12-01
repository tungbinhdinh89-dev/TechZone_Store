INSERT INTO site_settings (setting_key,title,setting_value,status) VALUES
('build-banner-enabled','Hiển thị banner tư vấn','1','published'),
('build-banner-eyebrow','Chữ phụ banner tư vấn','CẤU HÌNH CỦA BẠN. DẤU ẤN CỦA BẠN.','published'),
('build-banner-title','Tiêu đề banner tư vấn','Một chiếc PC. Vô vàn khả năng.','published'),
('build-banner-description','Mô tả banner tư vấn','Để TechZone giúp bạn chọn cấu hình phù hợp với đam mê và ngân sách.','published'),
('build-banner-cta-label','Nhãn CTA banner tư vấn','Tư vấn cấu hình miễn phí','published'),
('build-banner-cta-url','Đích CTA banner tư vấn','/contact','published'),
('about-value-1-enabled','Hiển thị giá trị 1','1','published'),
('about-value-1-title','Tiêu đề giá trị 1','Chính hãng & minh bạch','published'),
('about-value-1-description','Mô tả giá trị 1','Nguồn gốc rõ ràng, giá bán công khai và bảo hành đúng cam kết.','published'),
('about-value-2-enabled','Hiển thị giá trị 2','1','published'),
('about-value-2-title','Tiêu đề giá trị 2','Tư vấn từ đam mê','published'),
('about-value-2-description','Mô tả giá trị 2','Lắng nghe nhu cầu, đề xuất giải pháp phù hợp thay vì bán thứ đắt nhất.','published'),
('about-value-3-enabled','Hiển thị giá trị 3','1','published'),
('about-value-3-title','Tiêu đề giá trị 3','Chăm chút từng chi tiết','published'),
('about-value-3-description','Mô tả giá trị 3','Từ chọn linh kiện, lắp ráp, kiểm thử đến hỗ trợ sau bán hàng.','published')
ON DUPLICATE KEY UPDATE id=id;

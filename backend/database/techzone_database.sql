-- TechZone Database Export (Schema + Public Seed Data)
-- Generated: 2026-12-01 14:03:29 UTC
-- Compatible with MySQL 8.0+ / phpMyAdmin

SET NAMES utf8mb4;
SET TIME_ZONE = "+00:00";
SET FOREIGN_KEY_CHECKS = 0;

-- --------------------------------------------------------
-- Table structure for `articles`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `articles`;
CREATE TABLE `articles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `author_id` bigint unsigned NOT NULL,
  `title` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `summary` text NOT NULL,
  `content` mediumtext NOT NULL,
  `thumbnail_path` varchar(255) DEFAULT NULL,
  `seo_title` varchar(200) DEFAULT NULL,
  `meta_description` varchar(320) DEFAULT NULL,
  `keywords` varchar(255) DEFAULT NULL,
  `status` enum('draft','published','hidden') NOT NULL DEFAULT 'draft',
  `published_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `section` varchar(150) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_articles_slug` (`slug`),
  KEY `idx_articles_published` (`status`,`published_at`,`id`),
  KEY `idx_articles_author` (`author_id`,`created_at`,`id`),
  CONSTRAINT `fk_articles_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_articles_publication` CHECK (((`status` <> _utf8mb4'published') or (`published_at` is not null)))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `articles` (5 rows)
INSERT INTO `articles` (`id`, `author_id`, `title`, `slug`, `summary`, `content`, `thumbnail_path`, `seo_title`, `meta_description`, `keywords`, `status`, `published_at`, `section`) VALUES (1, 2, 'Build PC 20 triệu: Cấu hình nào đáng mua nhất 2026?', 'initial-news-1', '', 'Một bộ PC tốt không chỉ nằm ở thông số. Đó là sự cân bằng giữa CPU, GPU và nhu cầu sử dụng thực tế.\n\nVới ngân sách 20 triệu, Intel Core i5-14400F kết hợp GeForce RTX 4060 mang lại trải nghiệm Full HD mượt mà. RAM 16GB là mức khởi đầu hợp lý; nâng lên 32GB nếu bạn làm đồ họa hoặc đa nhiệm.\n\nĐừng tiết kiệm quá mức cho bộ nguồn. Nguồn 650W đạt chuẩn 80 Plus từ thương hiệu uy tín giúp hệ thống vận hành ổn định. SSD NVMe 1TB và case thông thoáng sẽ hoàn thiện cấu hình.\n\nLiên hệ TechZone để được tư vấn cấu hình phù hợp và lắp ráp miễn phí.', '/assets/images/news-1.jpg', NULL, NULL, NULL, 'published', '2026-11-24 13:04:43', 'Tư vấn cấu hình');
INSERT INTO `articles` (`id`, `author_id`, `title`, `slug`, `summary`, `content`, `thumbnail_path`, `seo_title`, `meta_description`, `keywords`, `status`, `published_at`, `section`) VALUES (2, 2, 'DDR4 hay DDR5: Đâu là lựa chọn phù hợp cho bạn?', 'initial-news-2', '', 'DDR5 cung cấp băng thông cao hơn, phù hợp các nền tảng mới. DDR4 vẫn là lựa chọn tiết kiệm và đủ tốt cho chơi game Full HD.\n\nHãy kiểm tra loại RAM mà mainboard hỗ trợ trước khi mua. DDR4 và DDR5 không thể lắp thay thế cho nhau. Với máy mới, 32GB DDR5 là lựa chọn dài hạn đáng cân nhắc.', '/assets/images/news-2.jpg', NULL, NULL, NULL, 'published', '2026-11-24 13:04:43', 'Kiến thức công nghệ');
INSERT INTO `articles` (`id`, `author_id`, `title`, `slug`, `summary`, `content`, `thumbnail_path`, `seo_title`, `meta_description`, `keywords`, `status`, `published_at`, `section`) VALUES (3, 2, '5 mẹo nâng cấp góc gaming mà không tốn quá nhiều', 'initial-news-3', '', 'Bắt đầu bằng cách sắp xếp dây cáp, vệ sinh bàn và đặt màn hình ngang tầm mắt.\n\nMột con chuột vừa tay, bàn phím phù hợp và ánh sáng dịu sẽ tạo khác biệt lớn. Hãy ưu tiên trải nghiệm sử dụng thay vì chỉ chạy theo RGB.', '/assets/images/news-3.jpg', NULL, NULL, NULL, 'published', '2026-11-24 13:04:43', 'Góc gaming');
INSERT INTO `articles` (`id`, `author_id`, `title`, `slug`, `summary`, `content`, `thumbnail_path`, `seo_title`, `meta_description`, `keywords`, `status`, `published_at`, `section`) VALUES (4, 2, 'Chuẩn bị gì trước khi nâng cấp máy tính?', 'initial-article-seed-upgrade', '', 'Nâng cấp máy tính nên bắt đầu bằng việc xác định nhu cầu: học tập, làm việc, chơi game hay sáng tạo nội dung. Ghi lại các tác vụ thường dùng và vấn đề đang gặp để lựa chọn linh kiện phù hợp.\n\nKiểm tra cấu hình hiện tại, socket CPU, loại RAM, khe lưu trữ, công suất nguồn và kích thước case. Không chọn linh kiện chỉ dựa vào tên thương hiệu hoặc hình ảnh.\n\nSao lưu dữ liệu quan trọng trước khi thao tác. Tắt máy, ngắt nguồn và đọc hướng dẫn của thiết bị. Khi chưa chắc chắn về khả năng tương thích, hãy cung cấp cấu hình cho kỹ thuật viên để được kiểm tra.\n\nSau khi lắp đặt, kiểm tra nhiệt độ, khả năng nhận linh kiện và độ ổn định qua các tác vụ thường ngày. Đây là nội dung mẫu để kiểm tra trang tin của TechZone.', '/assets/images/news-2.jpg', NULL, NULL, NULL, 'published', '2026-11-24 13:04:43', 'Kiến thức công nghệ');
INSERT INTO `articles` (`id`, `author_id`, `title`, `slug`, `summary`, `content`, `thumbnail_path`, `seo_title`, `meta_description`, `keywords`, `status`, `published_at`, `section`) VALUES (5, 2, 'Sắp xếp góc làm việc gọn gàng với phụ kiện phù hợp', 'initial-article-seed-desk', '', 'Một góc làm việc thuận tiện cần đủ không gian cho màn hình, bàn phím, chuột và tài liệu. Đặt các thiết bị thường dùng trong tầm với và tránh che các khe thông gió của máy tính.\n\nĐi dây dọc mép bàn bằng dây buộc phù hợp. Chừa khoảng trống cho đầu kết nối để có thể di chuyển thiết bị mà không kéo căng cáp.\n\nKhi chọn bàn phím và chuột, cân nhắc kích thước bàn, cảm giác sử dụng và nhu cầu kết nối. Đèn trang trí là yếu tố tùy chọn; ưu tiên sự thoải mái và ánh sáng phù hợp với công việc.\n\nVệ sinh định kỳ theo hướng dẫn của nhà sản xuất. Nội dung này là bài viết mẫu phục vụ kiểm tra giao diện tin tức và tìm kiếm trên TechZone.', '/assets/images/news-3.jpg', NULL, NULL, NULL, 'published', '2026-11-24 13:04:43', 'Tư vấn cấu hình');

-- --------------------------------------------------------
-- Table structure for `auth_attempts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `auth_attempts`;
CREATE TABLE `auth_attempts` (
  `scope` char(64) NOT NULL,
  `attempts` int unsigned NOT NULL DEFAULT '1',
  `window_started_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`scope`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `cart_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE `cart_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `cart_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `quantity` int unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_items_product` (`cart_id`,`product_id`),
  KEY `fk_cart_items_product` (`product_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cart_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_cart_items_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `carts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `carts`;
CREATE TABLE `carts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `processing_status` enum('unprocessed','processing','processed') NOT NULL DEFAULT 'unprocessed',
  `processing_by` bigint unsigned DEFAULT NULL,
  `processing_updated_at` datetime DEFAULT NULL,
  `revision` bigint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_carts_user` (`user_id`),
  KEY `idx_carts_processing` (`processing_status`,`updated_at`,`id`),
  KEY `fk_carts_processing_user` (`processing_by`),
  CONSTRAINT `fk_carts_processing_user` FOREIGN KEY (`processing_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `categories`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `parent_id` bigint unsigned DEFAULT NULL,
  `status` enum('active','hidden') NOT NULL DEFAULT 'active',
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `short_name` varchar(150) NOT NULL DEFAULT '',
  `detail` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`),
  KEY `idx_categories_visible` (`status`,`sort_order`,`id`),
  KEY `fk_categories_parent` (`parent_id`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `categories` (11 rows)
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (1, 'CPU - Bộ vi xử lý', 'cpu', NULL, 'active', 0, 'CPU', 'Intel, AMD');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (2, 'Mainboard - Bo mạch chủ', 'mainboard', NULL, 'active', 1, 'Mainboard', 'ASUS, MSI, Gigabyte');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (3, 'VGA - Card màn hình', 'gpu', NULL, 'active', 2, 'Card màn hình', 'NVIDIA, AMD Radeon');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (4, 'RAM - Bộ nhớ trong', 'ram', NULL, 'active', 3, 'RAM', 'DDR4, DDR5');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (5, 'SSD / HDD - Ổ cứng', 'ssd', NULL, 'active', 4, 'SSD / HDD', 'Nhanh hơn, lưu nhiều hơn');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (6, 'Nguồn máy tính', 'psu', NULL, 'active', 5, 'Nguồn / PSU', 'Ổn định & bền bỉ');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (7, 'Case - Vỏ máy tính', 'case', NULL, 'active', 6, 'Case PC', 'Dấu ấn riêng của bạn');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (8, 'Tản nhiệt máy tính', 'cooling', NULL, 'active', 7, 'Tản nhiệt', 'Mát mẻ, hiệu năng cao');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (9, 'Màn hình máy tính', 'monitor', NULL, 'active', 8, 'Màn hình', 'Mọi chi tiết đều sắc nét');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (10, 'Bàn phím, chuột & phụ kiện', 'accessories', NULL, 'active', 9, 'Phụ kiện', 'Hoàn thiện góc máy');
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `status`, `sort_order`, `short_name`, `detail`) VALUES (11, 'PC Gaming & Workstation', 'pc', NULL, 'active', 10, 'PC Gaming', 'Sẵn sàng chiến game');

-- --------------------------------------------------------
-- Table structure for `comments`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `comments`;
CREATE TABLE `comments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `article_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `content` text NOT NULL,
  `status` enum('pending','approved','hidden') NOT NULL DEFAULT 'pending',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comments_article_status` (`article_id`,`status`,`created_at`,`id`),
  KEY `idx_comments_moderation` (`status`,`created_at`,`id`),
  KEY `fk_comments_user` (`user_id`),
  CONSTRAINT `fk_comments_article` FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_comments_content` CHECK ((char_length(trim(`content`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `contacts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `contacts`;
CREATE TABLE `contacts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `email` varchar(254) NOT NULL,
  `subject` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `status` enum('unread','read','replied') NOT NULL DEFAULT 'unread',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_contacts_status_date` (`status`,`created_at`,`id`),
  KEY `idx_contacts_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `coupons`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(40) NOT NULL,
  `basis_points` smallint unsigned NOT NULL,
  `max_discount` decimal(15,2) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_coupons_code` (`code`),
  CONSTRAINT `chk_coupons_discount` CHECK ((`max_discount` >= 0)),
  CONSTRAINT `chk_coupons_rate` CHECK ((`basis_points` between 1 and 10000))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `coupons` (1 rows)
INSERT INTO `coupons` (`id`, `code`, `basis_points`, `max_discount`, `active`) VALUES (1, 'TECHZONE5', 500, '500000.00', 1);

-- --------------------------------------------------------
-- Table structure for `data_seeds`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `data_seeds`;
CREATE TABLE `data_seeds` (
  `name` varchar(100) NOT NULL,
  `applied_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `data_seeds` (1 rows)
INSERT INTO `data_seeds` (`name`) VALUES ('store-content-100-v2');

-- --------------------------------------------------------
-- Table structure for `faqs`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `faqs`;
CREATE TABLE `faqs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `question` varchar(255) NOT NULL,
  `answer` text NOT NULL,
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `status` enum('active','hidden') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_faqs_visible_order` (`status`,`sort_order`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `faqs` (5 rows)
INSERT INTO `faqs` (`id`, `question`, `answer`, `sort_order`, `status`) VALUES (1, 'TechZone có hỗ trợ lắp ráp PC miễn phí không?', 'Có. TechZone lắp ráp, đi dây và kiểm tra độ ổn định miễn phí khi bạn mua trọn bộ linh kiện tại cửa hàng.', 0, 'active');
INSERT INTO `faqs` (`id`, `question`, `answer`, `sort_order`, `status`) VALUES (2, 'Tôi có thể thanh toán bằng hình thức nào?', 'TechZone hỗ trợ thanh toán khi nhận hàng (COD). Bạn cần đăng nhập trước khi đặt hàng.', 0, 'active');
INSERT INTO `faqs` (`id`, `question`, `answer`, `sort_order`, `status`) VALUES (3, 'Phí vận chuyển được tính như thế nào?', 'Phí giao hàng mặc định 30.000₫. Miễn phí cho đơn từ 2.000.000₫ sau giảm giá. Phí chính xác được hiển thị trước khi xác nhận.', 0, 'active');
INSERT INTO `faqs` (`id`, `question`, `answer`, `sort_order`, `status`) VALUES (4, 'Chính sách bảo hành và đổi trả ra sao?', 'Sản phẩm được bảo hành chính hãng theo thời hạn ghi trên từng sản phẩm. Hỗ trợ đổi sản phẩm lỗi kỹ thuật trong 7 ngày sau khi kiểm tra.', 0, 'active');
INSERT INTO `faqs` (`id`, `question`, `answer`, `sort_order`, `status`) VALUES (5, 'Làm thế nào để hủy đơn hàng?', 'Vui lòng liên hệ TechZone để được hỗ trợ hủy đơn trước khi giao hàng. Việc hủy đơn do quản trị viên xác nhận.', 0, 'active');

-- --------------------------------------------------------
-- Table structure for `newsletter_subscribers`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `newsletter_subscribers`;
CREATE TABLE `newsletter_subscribers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(254) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_newsletter_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `order_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `product_name` varchar(200) NOT NULL,
  `sku` varchar(80) NOT NULL,
  `quantity` int unsigned NOT NULL,
  `unit_price` decimal(15,2) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `image_path` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_order_items_product` (`order_id`,`product_id`),
  KEY `fk_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_order_items_price` CHECK ((`unit_price` >= 0)),
  CONSTRAINT `chk_order_items_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `orders`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `order_number` varchar(32) NOT NULL,
  `recipient_name` varchar(150) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `shipping_address` text NOT NULL,
  `note` text,
  `total_amount` decimal(15,2) NOT NULL,
  `payment_method` enum('cod') NOT NULL DEFAULT 'cod',
  `status` enum('pending','confirmed','shipping','completed','cancelled') NOT NULL DEFAULT 'pending',
  `cancelled_at` datetime DEFAULT NULL,
  `inventory_restored_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `subtotal` decimal(15,2) NOT NULL DEFAULT '0.00',
  `discount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `shipping_fee` decimal(15,2) NOT NULL DEFAULT '0.00',
  `coupon_code` varchar(40) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_number` (`order_number`),
  KEY `idx_orders_user_date` (`user_id`,`created_at`,`id`),
  KEY `idx_orders_status_date` (`status`,`created_at`,`id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_orders_amounts` CHECK (((`subtotal` >= 0) and (`discount` >= 0) and (`shipping_fee` >= 0))),
  CONSTRAINT `chk_orders_cancellation` CHECK ((((`status` = _utf8mb4'cancelled') and (`cancelled_at` is not null) and (`inventory_restored_at` is not null)) or ((`status` <> _utf8mb4'cancelled') and (`cancelled_at` is null) and (`inventory_restored_at` is null)))),
  CONSTRAINT `chk_orders_total` CHECK ((`total_amount` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `pages`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `pages`;
CREATE TABLE `pages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(180) NOT NULL,
  `title` varchar(200) NOT NULL,
  `content` mediumtext NOT NULL,
  `seo_title` varchar(200) DEFAULT NULL,
  `meta_description` varchar(320) DEFAULT NULL,
  `status` enum('draft','published','hidden') NOT NULL DEFAULT 'draft',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `extra` text,
  `image_path` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pages_slug` (`slug`),
  KEY `idx_pages_visible` (`status`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `pages` (1 rows)
INSERT INTO `pages` (`id`, `slug`, `title`, `content`, `seo_title`, `meta_description`, `status`, `extra`, `image_path`) VALUES (1, 'initial-company-1', 'Công nghệ cho mọi đam mê.', 'TechZone là điểm đến của những người yêu công nghệ. Chúng tôi mang đến linh kiện chính hãng, những cấu hình được tuyển chọn kỹ lưỡng và dịch vụ tận tâm.\n\nTừ góc học tập đầu tiên đến cỗ máy sáng tạo chuyên nghiệp, TechZone luôn đồng hành cùng bạn. Minh bạch về giá, rõ ràng về bảo hành và tư vấn đúng nhu cầu là những điều chúng tôi cam kết.', NULL, NULL, 'published', '123 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh', NULL);

-- --------------------------------------------------------
-- Table structure for `product_images`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `alt_text` varchar(255) NOT NULL DEFAULT '',
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `primary_product_id` bigint unsigned GENERATED ALWAYS AS ((case when (`is_primary` = 1) then `product_id` else NULL end)) STORED,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_product_images_path` (`product_id`,`file_path`),
  UNIQUE KEY `uq_product_images_primary` (`primary_product_id`),
  KEY `idx_product_images_order` (`product_id`,`sort_order`,`id`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_product_images_primary` CHECK ((`is_primary` in (0,1)))
) ENGINE=InnoDB AUTO_INCREMENT=101 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `product_images` (100 rows)
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (1, 1, '/assets/images/gpu-asus.webp', 'Card màn hình ASUS Dual GeForce RTX 4060 OC 8GB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (2, 2, '/assets/images/cpu-intel.webp', 'CPU Intel Core i5-14400F (10 nhân / 16 luồng)', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (3, 3, '/assets/images/main-msi.webp', 'Mainboard MSI PRO B760M-A WIFI DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (4, 4, '/assets/images/ram-corsair.webp', 'RAM Corsair Vengeance RGB 32GB DDR5 6000MHz', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (5, 5, '/assets/images/ssd-samsung.webp', 'Ổ cứng SSD Samsung 990 PRO 1TB NVMe M.2', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (6, 6, '/assets/images/monitor-asus.webp', 'Màn hình ASUS TUF Gaming VG249Q3A 24 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (7, 7, '/assets/images/pc-gaming.webp', 'PC TechZone Nova – i5 14400F / RTX 4060 / 16GB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (8, 8, '/assets/images/keyboard.webp', 'Bàn phím cơ Logitech G PRO X RGB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (9, 9, '/assets/images/mouse.webp', 'Chuột gaming Logitech G502 HERO', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (10, 10, '/assets/images/cooler.webp', 'Tản nhiệt nước Cooler Master ML240L V2 ARGB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (11, 11, '/assets/images/psu.webp', 'Nguồn Corsair RM750e 750W 80 Plus Gold', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (12, 12, '/assets/images/case.webp', 'Vỏ case NZXT H5 Flow Black', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (13, 13, '/assets/images/cpu-intel.webp', 'Intel Core i3-12100F', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (14, 14, '/assets/images/cpu-intel.webp', 'Intel Core i3-13100F', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (15, 15, '/assets/images/cpu-intel.webp', 'Intel Core i5-12400F', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (16, 16, '/assets/images/cpu-intel.webp', 'Intel Core i5-13400F', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (17, 17, '/assets/images/cpu-intel.webp', 'Intel Core i7-13700F', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (18, 18, '/assets/images/cpu-intel.webp', 'AMD Ryzen 5 5600', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (19, 19, '/assets/images/cpu-intel.webp', 'AMD Ryzen 5 7600', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (20, 20, '/assets/images/cpu-intel.webp', 'AMD Ryzen 7 7700', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (21, 21, '/assets/images/main-msi.webp', 'ASUS PRIME H610M-K D4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (22, 22, '/assets/images/main-msi.webp', 'ASUS TUF GAMING B760M-PLUS WIFI', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (23, 23, '/assets/images/main-msi.webp', 'MSI PRO H610M-E DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (24, 24, '/assets/images/main-msi.webp', 'MSI MAG B650 TOMAHAWK WIFI', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (25, 25, '/assets/images/main-msi.webp', 'Gigabyte B760M DS3H DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (26, 26, '/assets/images/main-msi.webp', 'Gigabyte B650 AORUS ELITE AX', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (27, 27, '/assets/images/main-msi.webp', 'ASRock B550M Pro4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (28, 28, '/assets/images/main-msi.webp', 'ASRock B650M Pro RS', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (29, 29, '/assets/images/gpu-asus.webp', 'ASUS Dual GeForce RTX 3050', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (30, 30, '/assets/images/gpu-asus.webp', 'ASUS TUF Gaming GeForce RTX 4070', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (31, 31, '/assets/images/gpu-asus.webp', 'MSI GeForce RTX 4060 VENTUS 2X', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (32, 32, '/assets/images/gpu-asus.webp', 'MSI GeForce RTX 4070 SUPER VENTUS 2X', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (33, 33, '/assets/images/gpu-asus.webp', 'Gigabyte GeForce RTX 4060 EAGLE OC', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (34, 34, '/assets/images/gpu-asus.webp', 'Gigabyte GeForce RTX 4070 WINDFORCE OC', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (35, 35, '/assets/images/gpu-asus.webp', 'Sapphire PULSE Radeon RX 7600', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (36, 36, '/assets/images/gpu-asus.webp', 'Sapphire PULSE Radeon RX 7800 XT', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (37, 37, '/assets/images/ram-corsair.webp', 'Corsair Vengeance LPX 16GB DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (38, 38, '/assets/images/ram-corsair.webp', 'Corsair Vengeance LPX 32GB DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (39, 39, '/assets/images/ram-corsair.webp', 'Kingston FURY Beast 16GB DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (40, 40, '/assets/images/ram-corsair.webp', 'Kingston FURY Beast 32GB DDR5', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (41, 41, '/assets/images/ram-corsair.webp', 'G.Skill Ripjaws V 16GB DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (42, 42, '/assets/images/ram-corsair.webp', 'G.Skill Trident Z5 RGB 32GB DDR5', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (43, 43, '/assets/images/ram-corsair.webp', 'TeamGroup T-Force Delta RGB 32GB DDR4', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (44, 44, '/assets/images/ram-corsair.webp', 'ADATA XPG Lancer RGB 32GB DDR5', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (45, 45, '/assets/images/ssd-samsung.webp', 'Samsung 970 EVO Plus 500GB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (46, 46, '/assets/images/ssd-samsung.webp', 'Samsung 980 1TB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (47, 47, '/assets/images/ssd-samsung.webp', 'Samsung 990 PRO 2TB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (48, 48, '/assets/images/ssd-samsung.webp', 'Kingston NV2 500GB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (49, 49, '/assets/images/ssd-samsung.webp', 'Kingston KC3000 1TB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (50, 50, '/assets/images/ssd-samsung.webp', 'WD Blue SN580 1TB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (51, 51, '/assets/images/ssd-samsung.webp', 'WD Black SN850X 2TB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (52, 52, '/assets/images/ssd-samsung.webp', 'Crucial P3 Plus 1TB', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (53, 53, '/assets/images/psu.webp', 'Corsair CX550 550W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (54, 54, '/assets/images/psu.webp', 'Corsair RM650 650W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (55, 55, '/assets/images/psu.webp', 'Corsair RM850e 850W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (56, 56, '/assets/images/psu.webp', 'Cooler Master MWE Bronze 650W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (57, 57, '/assets/images/psu.webp', 'Cooler Master MWE Gold 750W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (58, 58, '/assets/images/psu.webp', 'MSI MAG A650BN 650W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (59, 59, '/assets/images/psu.webp', 'MSI MPG A850G PCIE5 850W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (60, 60, '/assets/images/psu.webp', 'Seasonic FOCUS GX-750 750W', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (61, 61, '/assets/images/case.webp', 'NZXT H5 Flow White', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (62, 62, '/assets/images/case.webp', 'NZXT H6 Flow Black', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (63, 63, '/assets/images/case.webp', 'Corsair 4000D Airflow Black', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (64, 64, '/assets/images/case.webp', 'Corsair 4000D Airflow White', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (65, 65, '/assets/images/case.webp', 'Cooler Master MasterBox Q300L', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (66, 66, '/assets/images/case.webp', 'Cooler Master TD500 Mesh V2', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (67, 67, '/assets/images/case.webp', 'DeepCool CH370 Black', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (68, 68, '/assets/images/case.webp', 'MSI MAG FORGE 100R', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (69, 69, '/assets/images/cooler.webp', 'DeepCool AK400', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (70, 70, '/assets/images/cooler.webp', 'DeepCool AK620', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (71, 71, '/assets/images/cooler.webp', 'DeepCool LE520 240mm', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (72, 72, '/assets/images/cooler.webp', 'Thermalright Peerless Assassin 120 SE', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (73, 73, '/assets/images/cooler.webp', 'Cooler Master Hyper 212 Halo', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (74, 74, '/assets/images/cooler.webp', 'Cooler Master MasterLiquid 360L Core', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (75, 75, '/assets/images/cooler.webp', 'NZXT Kraken 240', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (76, 76, '/assets/images/cooler.webp', 'Corsair iCUE H100i Elite Capellix XT', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (77, 77, '/assets/images/monitor-asus.webp', 'ASUS ProArt PA248QV 24 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (78, 78, '/assets/images/monitor-asus.webp', 'ASUS TUF Gaming VG27AQ 27 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (79, 79, '/assets/images/monitor-asus.webp', 'LG UltraGear 24GN60R 24 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (80, 80, '/assets/images/monitor-asus.webp', 'LG UltraGear 27GP850 27 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (81, 81, '/assets/images/monitor-asus.webp', 'Dell P2422H 24 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (82, 82, '/assets/images/monitor-asus.webp', 'Dell S2722QC 27 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (83, 83, '/assets/images/monitor-asus.webp', 'MSI G244F E2 24 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (84, 84, '/assets/images/monitor-asus.webp', 'Gigabyte M27Q 27 inch', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (85, 85, '/assets/images/keyboard.webp', 'Logitech G304 Lightspeed', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (86, 86, '/assets/images/keyboard.webp', 'Logitech G Pro X Superlight', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (87, 87, '/assets/images/keyboard.webp', 'Logitech MX Master 3S', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (88, 88, '/assets/images/keyboard.webp', 'Razer DeathAdder V2', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (89, 89, '/assets/images/keyboard.webp', 'Razer BlackWidow V3', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (90, 90, '/assets/images/keyboard.webp', 'Keychron K2', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (91, 91, '/assets/images/keyboard.webp', 'HyperX Cloud II', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (92, 92, '/assets/images/keyboard.webp', 'SteelSeries QcK Large', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (93, 93, '/assets/images/pc-gaming.webp', 'TechZone Office Essential', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (94, 94, '/assets/images/pc-gaming.webp', 'TechZone Office Plus', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (95, 95, '/assets/images/pc-gaming.webp', 'TechZone Study Compact', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (96, 96, '/assets/images/pc-gaming.webp', 'TechZone Gaming Entry', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (97, 97, '/assets/images/pc-gaming.webp', 'TechZone Gaming Performance', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (98, 98, '/assets/images/pc-gaming.webp', 'TechZone Gaming Ultra', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (99, 99, '/assets/images/pc-gaming.webp', 'TechZone Creator Studio', 1, 0);
INSERT INTO `product_images` (`id`, `product_id`, `file_path`, `alt_text`, `is_primary`, `sort_order`) VALUES (100, 100, '/assets/images/pc-gaming.webp', 'TechZone Workstation Pro', 1, 0);

-- --------------------------------------------------------
-- Table structure for `products`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint unsigned NOT NULL,
  `sku` varchar(80) NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `brand` varchar(100) NOT NULL DEFAULT '',
  `price` decimal(15,2) NOT NULL DEFAULT '0.00',
  `stock` int unsigned NOT NULL DEFAULT '0',
  `description` text NOT NULL,
  `specifications` text,
  `featured` tinyint(1) NOT NULL DEFAULT '0',
  `status` enum('active','hidden','discontinued') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `old_price` decimal(15,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_products_sku` (`sku`),
  UNIQUE KEY `uq_products_slug` (`slug`),
  KEY `idx_products_category_visible` (`category_id`,`status`,`created_at`,`id`),
  KEY `idx_products_visible` (`status`,`created_at`,`id`),
  KEY `idx_products_featured` (`status`,`featured`,`id`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_products_featured` CHECK ((`featured` in (0,1))),
  CONSTRAINT `chk_products_old_price` CHECK ((`old_price` >= 0)),
  CONSTRAINT `chk_products_price` CHECK ((`price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=101 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `products` (100 rows)
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (1, 3, 'TZ-INITIAL-GPU-ASUS', 'Card màn hình ASUS Dual GeForce RTX 4060 OC 8GB', 'initial-gpu-asus', 'ASUS', '7490000.00', 15, 'Card màn hình ASUS Dual GeForce RTX 4060 OC 8GB', '8GB GDDR6\nPCIe 4.0\nBảo hành 36 tháng', 1, 'active', '8990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (2, 1, 'TZ-INITIAL-CPU-INTEL', 'CPU Intel Core i5-14400F (10 nhân / 16 luồng)', 'initial-cpu-intel', 'Intel', '4290000.00', 15, 'CPU Intel Core i5-14400F (10 nhân / 16 luồng)', 'Socket LGA 1700\nUp to 4.7GHz\nBảo hành 36 tháng', 1, 'active', '4990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (3, 2, 'TZ-INITIAL-MAIN-MSI', 'Mainboard MSI PRO B760M-A WIFI DDR4', 'initial-main-msi', 'MSI', '3190000.00', 15, 'Mainboard MSI PRO B760M-A WIFI DDR4', 'Intel B760\nDDR4\nWi-Fi 6E', 1, 'active', '3790000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (4, 4, 'TZ-INITIAL-RAM-CORSAIR', 'RAM Corsair Vengeance RGB 32GB DDR5 6000MHz', 'initial-ram-corsair', 'Corsair', '2790000.00', 15, 'RAM Corsair Vengeance RGB 32GB DDR5 6000MHz', '32GB (2 x 16GB)\nDDR5 6000MHz\nRGB', 1, 'active', '3290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (5, 5, 'TZ-INITIAL-SSD-SAMSUNG', 'Ổ cứng SSD Samsung 990 PRO 1TB NVMe M.2', 'initial-ssd-samsung', 'Samsung', '2290000.00', 15, 'Ổ cứng SSD Samsung 990 PRO 1TB NVMe M.2', '1TB\nPCIe Gen 4.0\n7.450 MB/s', 1, 'active', '2890000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (6, 9, 'TZ-INITIAL-MONITOR-ASUS', 'Màn hình ASUS TUF Gaming VG249Q3A 24 inch', 'initial-monitor-asus', 'ASUS', '2990000.00', 15, 'Màn hình ASUS TUF Gaming VG249Q3A 24 inch', 'Full HD IPS\n180Hz\n1ms', 1, 'active', '3590000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (7, 11, 'TZ-INITIAL-PC-GAMING', 'PC TechZone Nova – i5 14400F / RTX 4060 / 16GB', 'initial-pc-gaming', 'TechZone', '18990000.00', 15, 'PC TechZone Nova – i5 14400F / RTX 4060 / 16GB', 'Intel Core i5\nRTX 4060 8GB\nSSD 512GB', 1, 'active', '21990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (8, 10, 'TZ-INITIAL-KEYBOARD', 'Bàn phím cơ Logitech G PRO X RGB', 'initial-keyboard', 'Logitech', '2190000.00', 15, 'Bàn phím cơ Logitech G PRO X RGB', 'GX Blue Switch\nTenkeyless\nLIGHTSYNC RGB', 1, 'active', '2690000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (9, 10, 'TZ-INITIAL-MOUSE', 'Chuột gaming Logitech G502 HERO', 'initial-mouse', 'Logitech', '890000.00', 15, 'Chuột gaming Logitech G502 HERO', '25.600 DPI\n11 nút lập trình\nRGB', 1, 'active', '1190000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (10, 8, 'TZ-INITIAL-COOLER', 'Tản nhiệt nước Cooler Master ML240L V2 ARGB', 'initial-cooler', 'Cooler Master', '1790000.00', 15, 'Tản nhiệt nước Cooler Master ML240L V2 ARGB', '240mm\nARGB\nIntel / AMD', 1, 'active', '2190000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (11, 6, 'TZ-INITIAL-PSU', 'Nguồn Corsair RM750e 750W 80 Plus Gold', 'initial-psu', 'Corsair', '2390000.00', 15, 'Nguồn Corsair RM750e 750W 80 Plus Gold', '750W\n80 Plus Gold\nFull Modular', 1, 'active', '2790000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (12, 7, 'TZ-INITIAL-CASE', 'Vỏ case NZXT H5 Flow Black', 'initial-case', 'NZXT', '1890000.00', 15, 'Vỏ case NZXT H5 Flow Black', 'Mid Tower\nKính cường lực\nAirflow', 1, 'active', '2290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (13, 1, 'TZ-INITIAL-SEED-CPU-01', 'Intel Core i3-12100F', 'initial-seed-cpu-01', 'Intel', '2200000.00', 10, 'Intel Core i3-12100F thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '2500000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (14, 1, 'TZ-INITIAL-SEED-CPU-02', 'Intel Core i3-13100F', 'initial-seed-cpu-02', 'Intel', '2700000.00', 14, 'Intel Core i3-13100F thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2700000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (15, 1, 'TZ-INITIAL-SEED-CPU-03', 'Intel Core i5-12400F', 'initial-seed-cpu-03', 'Intel', '3200000.00', 18, 'Intel Core i5-12400F thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3200000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (16, 1, 'TZ-INITIAL-SEED-CPU-04', 'Intel Core i5-13400F', 'initial-seed-cpu-04', 'Intel', '3700000.00', 22, 'Intel Core i5-13400F thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '4000000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (17, 1, 'TZ-INITIAL-SEED-CPU-05', 'Intel Core i7-13700F', 'initial-seed-cpu-05', 'Intel', '4200000.00', 26, 'Intel Core i7-13700F thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '4200000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (18, 1, 'TZ-INITIAL-SEED-CPU-06', 'AMD Ryzen 5 5600', 'initial-seed-cpu-06', 'AMD', '4700000.00', 30, 'AMD Ryzen 5 5600 thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '4700000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (19, 1, 'TZ-INITIAL-SEED-CPU-07', 'AMD Ryzen 5 7600', 'initial-seed-cpu-07', 'AMD', '5200000.00', 3, 'AMD Ryzen 5 7600 thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '5500000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (20, 1, 'TZ-INITIAL-SEED-CPU-08', 'AMD Ryzen 7 7700', 'initial-seed-cpu-08', 'AMD', '5700000.00', 0, 'AMD Ryzen 7 7700 thuộc nhóm CPU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'CPU - Bộ vi xử lý\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '5700000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (21, 2, 'TZ-INITIAL-SEED-MAINBOARD-01', 'ASUS PRIME H610M-K D4', 'initial-seed-mainboard-01', 'ASUS', '1800000.00', 10, 'ASUS PRIME H610M-K D4 thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '2100000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (22, 2, 'TZ-INITIAL-SEED-MAINBOARD-02', 'ASUS TUF GAMING B760M-PLUS WIFI', 'initial-seed-mainboard-02', 'ASUS', '2150000.00', 14, 'ASUS TUF GAMING B760M-PLUS WIFI thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2150000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (23, 2, 'TZ-INITIAL-SEED-MAINBOARD-03', 'MSI PRO H610M-E DDR4', 'initial-seed-mainboard-03', 'MSI', '2500000.00', 18, 'MSI PRO H610M-E DDR4 thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2500000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (24, 2, 'TZ-INITIAL-SEED-MAINBOARD-04', 'MSI MAG B650 TOMAHAWK WIFI', 'initial-seed-mainboard-04', 'MSI', '2850000.00', 22, 'MSI MAG B650 TOMAHAWK WIFI thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3150000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (25, 2, 'TZ-INITIAL-SEED-MAINBOARD-05', 'Gigabyte B760M DS3H DDR4', 'initial-seed-mainboard-05', 'Gigabyte', '3200000.00', 26, 'Gigabyte B760M DS3H DDR4 thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3200000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (26, 2, 'TZ-INITIAL-SEED-MAINBOARD-06', 'Gigabyte B650 AORUS ELITE AX', 'initial-seed-mainboard-06', 'Gigabyte', '3550000.00', 30, 'Gigabyte B650 AORUS ELITE AX thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3550000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (27, 2, 'TZ-INITIAL-SEED-MAINBOARD-07', 'ASRock B550M Pro4', 'initial-seed-mainboard-07', 'ASRock', '3900000.00', 3, 'ASRock B550M Pro4 thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '4200000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (28, 2, 'TZ-INITIAL-SEED-MAINBOARD-08', 'ASRock B650M Pro RS', 'initial-seed-mainboard-08', 'ASRock', '4250000.00', 0, 'ASRock B650M Pro RS thuộc nhóm Mainboard.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Mainboard - Bo mạch chủ\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '4250000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (29, 3, 'TZ-INITIAL-SEED-GPU-01', 'ASUS Dual GeForce RTX 3050', 'initial-seed-gpu-01', 'ASUS', '4500000.00', 10, 'ASUS Dual GeForce RTX 3050 thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '4800000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (30, 3, 'TZ-INITIAL-SEED-GPU-02', 'ASUS TUF Gaming GeForce RTX 4070', 'initial-seed-gpu-02', 'ASUS', '5700000.00', 14, 'ASUS TUF Gaming GeForce RTX 4070 thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '5700000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (31, 3, 'TZ-INITIAL-SEED-GPU-03', 'MSI GeForce RTX 4060 VENTUS 2X', 'initial-seed-gpu-03', 'MSI', '6900000.00', 18, 'MSI GeForce RTX 4060 VENTUS 2X thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '6900000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (32, 3, 'TZ-INITIAL-SEED-GPU-04', 'MSI GeForce RTX 4070 SUPER VENTUS 2X', 'initial-seed-gpu-04', 'MSI', '8100000.00', 22, 'MSI GeForce RTX 4070 SUPER VENTUS 2X thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '8400000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (33, 3, 'TZ-INITIAL-SEED-GPU-05', 'Gigabyte GeForce RTX 4060 EAGLE OC', 'initial-seed-gpu-05', 'Gigabyte', '9300000.00', 26, 'Gigabyte GeForce RTX 4060 EAGLE OC thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '9300000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (34, 3, 'TZ-INITIAL-SEED-GPU-06', 'Gigabyte GeForce RTX 4070 WINDFORCE OC', 'initial-seed-gpu-06', 'Gigabyte', '10500000.00', 30, 'Gigabyte GeForce RTX 4070 WINDFORCE OC thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '10500000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (35, 3, 'TZ-INITIAL-SEED-GPU-07', 'Sapphire PULSE Radeon RX 7600', 'initial-seed-gpu-07', 'Sapphire', '11700000.00', 3, 'Sapphire PULSE Radeon RX 7600 thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '12000000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (36, 3, 'TZ-INITIAL-SEED-GPU-08', 'Sapphire PULSE Radeon RX 7800 XT', 'initial-seed-gpu-08', 'Sapphire', '12900000.00', 0, 'Sapphire PULSE Radeon RX 7800 XT thuộc nhóm Card màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'VGA - Card màn hình\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '12900000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (37, 4, 'TZ-INITIAL-SEED-RAM-01', 'Corsair Vengeance LPX 16GB DDR4', 'initial-seed-ram-01', 'Corsair', '790000.00', 10, 'Corsair Vengeance LPX 16GB DDR4 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '1090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (38, 4, 'TZ-INITIAL-SEED-RAM-02', 'Corsair Vengeance LPX 32GB DDR4', 'initial-seed-ram-02', 'Corsair', '1040000.00', 14, 'Corsair Vengeance LPX 32GB DDR4 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1040000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (39, 4, 'TZ-INITIAL-SEED-RAM-03', 'Kingston FURY Beast 16GB DDR4', 'initial-seed-ram-03', 'Kingston', '1290000.00', 18, 'Kingston FURY Beast 16GB DDR4 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (40, 4, 'TZ-INITIAL-SEED-RAM-04', 'Kingston FURY Beast 32GB DDR5', 'initial-seed-ram-04', 'Kingston', '1540000.00', 22, 'Kingston FURY Beast 32GB DDR5 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1840000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (41, 4, 'TZ-INITIAL-SEED-RAM-05', 'G.Skill Ripjaws V 16GB DDR4', 'initial-seed-ram-05', 'G.Skill', '1790000.00', 26, 'G.Skill Ripjaws V 16GB DDR4 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1790000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (42, 4, 'TZ-INITIAL-SEED-RAM-06', 'G.Skill Trident Z5 RGB 32GB DDR5', 'initial-seed-ram-06', 'G.Skill', '2040000.00', 30, 'G.Skill Trident Z5 RGB 32GB DDR5 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2040000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (43, 4, 'TZ-INITIAL-SEED-RAM-07', 'TeamGroup T-Force Delta RGB 32GB DDR4', 'initial-seed-ram-07', 'TeamGroup', '2290000.00', 3, 'TeamGroup T-Force Delta RGB 32GB DDR4 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2590000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (44, 4, 'TZ-INITIAL-SEED-RAM-08', 'ADATA XPG Lancer RGB 32GB DDR5', 'initial-seed-ram-08', 'ADATA', '2540000.00', 0, 'ADATA XPG Lancer RGB 32GB DDR5 thuộc nhóm RAM.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'RAM - Bộ nhớ trong\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2540000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (45, 5, 'TZ-INITIAL-SEED-SSD-01', 'Samsung 970 EVO Plus 500GB', 'initial-seed-ssd-01', 'Samsung', '690000.00', 10, 'Samsung 970 EVO Plus 500GB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (46, 5, 'TZ-INITIAL-SEED-SSD-02', 'Samsung 980 1TB', 'initial-seed-ssd-02', 'Samsung', '1040000.00', 14, 'Samsung 980 1TB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1040000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (47, 5, 'TZ-INITIAL-SEED-SSD-03', 'Samsung 990 PRO 2TB', 'initial-seed-ssd-03', 'Samsung', '1390000.00', 18, 'Samsung 990 PRO 2TB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1390000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (48, 5, 'TZ-INITIAL-SEED-SSD-04', 'Kingston NV2 500GB', 'initial-seed-ssd-04', 'Kingston', '1740000.00', 22, 'Kingston NV2 500GB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2040000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (49, 5, 'TZ-INITIAL-SEED-SSD-05', 'Kingston KC3000 1TB', 'initial-seed-ssd-05', 'Kingston', '2090000.00', 26, 'Kingston KC3000 1TB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (50, 5, 'TZ-INITIAL-SEED-SSD-06', 'WD Blue SN580 1TB', 'initial-seed-ssd-06', 'WD', '2440000.00', 30, 'WD Blue SN580 1TB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2440000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (51, 5, 'TZ-INITIAL-SEED-SSD-07', 'WD Black SN850X 2TB', 'initial-seed-ssd-07', 'WD', '2790000.00', 3, 'WD Black SN850X 2TB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (52, 5, 'TZ-INITIAL-SEED-SSD-08', 'Crucial P3 Plus 1TB', 'initial-seed-ssd-08', 'Crucial', '3140000.00', 0, 'Crucial P3 Plus 1TB thuộc nhóm SSD / HDD.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'SSD / HDD - Ổ cứng\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3140000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (53, 6, 'TZ-INITIAL-SEED-PSU-01', 'Corsair CX550 550W', 'initial-seed-psu-01', 'Corsair', '890000.00', 10, 'Corsair CX550 550W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '1190000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (54, 6, 'TZ-INITIAL-SEED-PSU-02', 'Corsair RM650 650W', 'initial-seed-psu-02', 'Corsair', '1190000.00', 14, 'Corsair RM650 650W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1190000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (55, 6, 'TZ-INITIAL-SEED-PSU-03', 'Corsair RM850e 850W', 'initial-seed-psu-03', 'Corsair', '1490000.00', 18, 'Corsair RM850e 850W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1490000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (56, 6, 'TZ-INITIAL-SEED-PSU-04', 'Cooler Master MWE Bronze 650W', 'initial-seed-psu-04', 'Cooler Master', '1790000.00', 22, 'Cooler Master MWE Bronze 650W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (57, 6, 'TZ-INITIAL-SEED-PSU-05', 'Cooler Master MWE Gold 750W', 'initial-seed-psu-05', 'Cooler Master', '2090000.00', 26, 'Cooler Master MWE Gold 750W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (58, 6, 'TZ-INITIAL-SEED-PSU-06', 'MSI MAG A650BN 650W', 'initial-seed-psu-06', 'MSI', '2390000.00', 30, 'MSI MAG A650BN 650W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2390000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (59, 6, 'TZ-INITIAL-SEED-PSU-07', 'MSI MPG A850G PCIE5 850W', 'initial-seed-psu-07', 'MSI', '2690000.00', 3, 'MSI MPG A850G PCIE5 850W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (60, 6, 'TZ-INITIAL-SEED-PSU-08', 'Seasonic FOCUS GX-750 750W', 'initial-seed-psu-08', 'Seasonic', '2990000.00', 0, 'Seasonic FOCUS GX-750 750W thuộc nhóm Nguồn / PSU.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Nguồn máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (61, 7, 'TZ-INITIAL-SEED-CASE-01', 'NZXT H5 Flow White', 'initial-seed-case-01', 'NZXT', '790000.00', 10, 'NZXT H5 Flow White thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '1090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (62, 7, 'TZ-INITIAL-SEED-CASE-02', 'NZXT H6 Flow Black', 'initial-seed-case-02', 'NZXT', '1040000.00', 14, 'NZXT H6 Flow Black thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1040000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (63, 7, 'TZ-INITIAL-SEED-CASE-03', 'Corsair 4000D Airflow Black', 'initial-seed-case-03', 'Corsair', '1290000.00', 18, 'Corsair 4000D Airflow Black thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (64, 7, 'TZ-INITIAL-SEED-CASE-04', 'Corsair 4000D Airflow White', 'initial-seed-case-04', 'Corsair', '1540000.00', 22, 'Corsair 4000D Airflow White thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1840000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (65, 7, 'TZ-INITIAL-SEED-CASE-05', 'Cooler Master MasterBox Q300L', 'initial-seed-case-05', 'Cooler Master', '1790000.00', 26, 'Cooler Master MasterBox Q300L thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1790000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (66, 7, 'TZ-INITIAL-SEED-CASE-06', 'Cooler Master TD500 Mesh V2', 'initial-seed-case-06', 'Cooler Master', '2040000.00', 30, 'Cooler Master TD500 Mesh V2 thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2040000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (67, 7, 'TZ-INITIAL-SEED-CASE-07', 'DeepCool CH370 Black', 'initial-seed-case-07', 'DeepCool', '2290000.00', 3, 'DeepCool CH370 Black thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2590000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (68, 7, 'TZ-INITIAL-SEED-CASE-08', 'MSI MAG FORGE 100R', 'initial-seed-case-08', 'MSI', '2540000.00', 0, 'MSI MAG FORGE 100R thuộc nhóm Case PC.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Case - Vỏ máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2540000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (69, 8, 'TZ-INITIAL-SEED-COOLING-01', 'DeepCool AK400', 'initial-seed-cooling-01', 'DeepCool', '390000.00', 10, 'DeepCool AK400 thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '690000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (70, 8, 'TZ-INITIAL-SEED-COOLING-02', 'DeepCool AK620', 'initial-seed-cooling-02', 'DeepCool', '840000.00', 14, 'DeepCool AK620 thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '840000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (71, 8, 'TZ-INITIAL-SEED-COOLING-03', 'DeepCool LE520 240mm', 'initial-seed-cooling-03', 'DeepCool', '1290000.00', 18, 'DeepCool LE520 240mm thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (72, 8, 'TZ-INITIAL-SEED-COOLING-04', 'Thermalright Peerless Assassin 120 SE', 'initial-seed-cooling-04', 'Thermalright', '1740000.00', 22, 'Thermalright Peerless Assassin 120 SE thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2040000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (73, 8, 'TZ-INITIAL-SEED-COOLING-05', 'Cooler Master Hyper 212 Halo', 'initial-seed-cooling-05', 'Cooler Master', '2190000.00', 26, 'Cooler Master Hyper 212 Halo thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2190000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (74, 8, 'TZ-INITIAL-SEED-COOLING-06', 'Cooler Master MasterLiquid 360L Core', 'initial-seed-cooling-06', 'Cooler Master', '2640000.00', 30, 'Cooler Master MasterLiquid 360L Core thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2640000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (75, 8, 'TZ-INITIAL-SEED-COOLING-07', 'NZXT Kraken 240', 'initial-seed-cooling-07', 'NZXT', '3090000.00', 3, 'NZXT Kraken 240 thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3390000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (76, 8, 'TZ-INITIAL-SEED-COOLING-08', 'Corsair iCUE H100i Elite Capellix XT', 'initial-seed-cooling-08', 'Corsair', '3540000.00', 0, 'Corsair iCUE H100i Elite Capellix XT thuộc nhóm Tản nhiệt.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Tản nhiệt máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3540000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (77, 9, 'TZ-INITIAL-SEED-MONITOR-01', 'ASUS ProArt PA248QV 24 inch', 'initial-seed-monitor-01', 'ASUS', '2490000.00', 10, 'ASUS ProArt PA248QV 24 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '2790000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (78, 9, 'TZ-INITIAL-SEED-MONITOR-02', 'ASUS TUF Gaming VG27AQ 27 inch', 'initial-seed-monitor-02', 'ASUS', '3190000.00', 14, 'ASUS TUF Gaming VG27AQ 27 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3190000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (79, 9, 'TZ-INITIAL-SEED-MONITOR-03', 'LG UltraGear 24GN60R 24 inch', 'initial-seed-monitor-03', 'LG', '3890000.00', 18, 'LG UltraGear 24GN60R 24 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3890000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (80, 9, 'TZ-INITIAL-SEED-MONITOR-04', 'LG UltraGear 27GP850 27 inch', 'initial-seed-monitor-04', 'LG', '4590000.00', 22, 'LG UltraGear 27GP850 27 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '4890000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (81, 9, 'TZ-INITIAL-SEED-MONITOR-05', 'Dell P2422H 24 inch', 'initial-seed-monitor-05', 'Dell', '5290000.00', 26, 'Dell P2422H 24 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '5290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (82, 9, 'TZ-INITIAL-SEED-MONITOR-06', 'Dell S2722QC 27 inch', 'initial-seed-monitor-06', 'Dell', '5990000.00', 30, 'Dell S2722QC 27 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '5990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (83, 9, 'TZ-INITIAL-SEED-MONITOR-07', 'MSI G244F E2 24 inch', 'initial-seed-monitor-07', 'MSI', '6690000.00', 3, 'MSI G244F E2 24 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '6990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (84, 9, 'TZ-INITIAL-SEED-MONITOR-08', 'Gigabyte M27Q 27 inch', 'initial-seed-monitor-08', 'Gigabyte', '7390000.00', 0, 'Gigabyte M27Q 27 inch thuộc nhóm Màn hình.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Màn hình máy tính\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '7390000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (85, 10, 'TZ-INITIAL-SEED-ACCESSORIES-01', 'Logitech G304 Lightspeed', 'initial-seed-accessories-01', 'Logitech', '290000.00', 10, 'Logitech G304 Lightspeed thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '590000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (86, 10, 'TZ-INITIAL-SEED-ACCESSORIES-02', 'Logitech G Pro X Superlight', 'initial-seed-accessories-02', 'Logitech', '690000.00', 14, 'Logitech G Pro X Superlight thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '690000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (87, 10, 'TZ-INITIAL-SEED-ACCESSORIES-03', 'Logitech MX Master 3S', 'initial-seed-accessories-03', 'Logitech', '1090000.00', 18, 'Logitech MX Master 3S thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (88, 10, 'TZ-INITIAL-SEED-ACCESSORIES-04', 'Razer DeathAdder V2', 'initial-seed-accessories-04', 'Razer', '1490000.00', 22, 'Razer DeathAdder V2 thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1790000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (89, 10, 'TZ-INITIAL-SEED-ACCESSORIES-05', 'Razer BlackWidow V3', 'initial-seed-accessories-05', 'Razer', '1890000.00', 26, 'Razer BlackWidow V3 thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '1890000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (90, 10, 'TZ-INITIAL-SEED-ACCESSORIES-06', 'Keychron K2', 'initial-seed-accessories-06', 'Keychron', '2290000.00', 30, 'Keychron K2 thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (91, 10, 'TZ-INITIAL-SEED-ACCESSORIES-07', 'HyperX Cloud II', 'initial-seed-accessories-07', 'HyperX', '2690000.00', 3, 'HyperX Cloud II thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '2990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (92, 10, 'TZ-INITIAL-SEED-ACCESSORIES-08', 'SteelSeries QcK Large', 'initial-seed-accessories-08', 'SteelSeries', '3090000.00', 0, 'SteelSeries QcK Large thuộc nhóm Phụ kiện.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'Bàn phím, chuột & phụ kiện\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '3090000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (93, 11, 'TZ-INITIAL-SEED-PC-01', 'TechZone Office Essential', 'initial-seed-pc-01', 'TechZone', '6990000.00', 10, 'TechZone Office Essential thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 1, 'active', '7290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (94, 11, 'TZ-INITIAL-SEED-PC-02', 'TechZone Office Plus', 'initial-seed-pc-02', 'TechZone', '9990000.00', 14, 'TechZone Office Plus thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '9990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (95, 11, 'TZ-INITIAL-SEED-PC-03', 'TechZone Study Compact', 'initial-seed-pc-03', 'TechZone', '12990000.00', 18, 'TechZone Study Compact thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '12990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (96, 11, 'TZ-INITIAL-SEED-PC-04', 'TechZone Gaming Entry', 'initial-seed-pc-04', 'TechZone', '15990000.00', 22, 'TechZone Gaming Entry thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '16290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (97, 11, 'TZ-INITIAL-SEED-PC-05', 'TechZone Gaming Performance', 'initial-seed-pc-05', 'TechZone', '18990000.00', 26, 'TechZone Gaming Performance thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '18990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (98, 11, 'TZ-INITIAL-SEED-PC-06', 'TechZone Gaming Ultra', 'initial-seed-pc-06', 'TechZone', '21990000.00', 30, 'TechZone Gaming Ultra thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '21990000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (99, 11, 'TZ-INITIAL-SEED-PC-07', 'TechZone Creator Studio', 'initial-seed-pc-07', 'TechZone', '24990000.00', 3, 'TechZone Creator Studio thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '25290000.00');
INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `brand`, `price`, `stock`, `description`, `specifications`, `featured`, `status`, `old_price`) VALUES (100, 11, 'TZ-INITIAL-SEED-PC-08', 'TechZone Workstation Pro', 'initial-seed-pc-08', 'TechZone', '27990000.00', 0, 'TechZone Workstation Pro thuộc nhóm PC Gaming.\n\nDữ liệu được tạo để thử nghiệm danh sách, tìm kiếm, giỏ hàng và quản trị sản phẩm TechZone. Giá, tồn kho và ảnh là dữ liệu minh họa, không phải báo giá hoặc xác nhận thông số của nhà sản xuất. Cần cập nhật thông tin chính thức trước khi bán thực tế.', 'PC Gaming & Workstation\nDữ liệu mẫu phục vụ kiểm tra cửa hàng', 0, 'active', '27990000.00');

-- --------------------------------------------------------
-- Table structure for `schema_migrations`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `schema_migrations`;
CREATE TABLE `schema_migrations` (
  `version` varchar(160) NOT NULL,
  `checksum` char(64) NOT NULL,
  `applied_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `schema_migrations` (13 rows)
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('001_identity.sql', '1aa18b806948742762d35e08452c985dde3106190b459a48d046608d043df6eb');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('002_catalog.sql', 'c0a3b5f59ea743d9a01a00ed3e1d43f9871a490cf083e1027a02f30a7115a7a2');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('003_sales.sql', 'c3a8e0797af736a01e686b0f42f95cbf5e3b89ca9bc8461baf06dc4469563236');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('004_editorial.sql', '6669d5d2d123ff31bb605351d228742526b9cd37921d33a4887aeccfa6886a0c');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('005_communication.sql', '3fc2ab22b85ee25fdc494504b17e6655e6bd9a4ccceaeb4178c47b3f90053341');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('006_site.sql', '595496ecc9575d45899243bd36ec9148a0785d45cc8e07da9cf882824c3c8d3c');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('007_frontend_persistence.sql', '83f5b06d35239612e963f493cd2d7b4b5a54b132ce06af574326b7879a95773f');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('008_migration.sql', '4d64556605cbeb7a1c297a9ba006aee168307f22c3f9046158a37d93729ff441');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('009_store_shipping_defaults.sql', 'bc1f18ba7ae4f782d4879e4f457104f5723c0afaa7959fd22640e66ebaedd788');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('010_cart_processing.sql', '5a6bf3c260947ba853a1f1d00463fe607bd725d440bf6f1a4c3cb9fe8c3db951');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('011_public_presentation.sql', 'e2935ec331ab7da790603dc8161ed9137150f6eaa2f1ac5bf048966e0bd33abb');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('012_addmigration.sql', '9bfc51d9ffdaf18ec412e11a22ebd764281bc2a1dd83c642dfe5b92b9fe3c1b4');
INSERT INTO `schema_migrations` (`version`, `checksum`) VALUES ('013_checkout_intents.sql', 'f3741e23e5e06fac46c7afb48bd58354deaf279096e668e9197a6266f298654f');

-- --------------------------------------------------------
-- Table structure for `services`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `services`;
CREATE TABLE `services` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `description` text NOT NULL,
  `price` decimal(15,2) NOT NULL DEFAULT '0.00',
  `status` enum('active','hidden') NOT NULL DEFAULT 'active',
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `price_label` varchar(150) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_services_slug` (`slug`),
  KEY `idx_services_visible_order` (`status`,`sort_order`,`id`),
  CONSTRAINT `chk_services_price` CHECK ((`price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `services` (8 rows)
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (1, 'Lắp ráp PC trọn bộ', 'initial-price-1', 'Miễn phí khi mua linh kiện tại TechZone', '0.00', 'active', 0, '');
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (2, 'Vệ sinh PC cơ bản', 'initial-price-2', 'Vệ sinh bụi, kiểm tra quạt và nhiệt độ', '150000.00', 'active', 0, '');
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (3, 'Vệ sinh chuyên sâu & thay keo', 'initial-price-3', 'Vệ sinh toàn bộ, thay keo CPU chất lượng cao', '300000.00', 'active', 0, '');
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (4, 'Cài đặt hệ điều hành', 'initial-price-4', 'Cài đặt driver; bản quyền phần mềm tính riêng', '200000.00', 'active', 0, '');
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (5, 'Lắp đặt linh kiện nâng cấp', 'initial-price-5', 'Kiểm tra tương thích và kiểm thử hệ thống', '100000.00', 'active', 0, '');
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (6, 'Tư vấn & lắp ráp PC', 'initial-service-1', 'Lựa chọn linh kiện tương thích, tối ưu theo ngân sách. Lắp ráp, đi dây gọn gàng và kiểm thử trước khi bàn giao.', '0.00', 'active', 0, 'Miễn phí khi mua trọn bộ');
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (7, 'Vệ sinh & bảo dưỡng', 'initial-service-2', 'Vệ sinh chuyên sâu, thay keo tản nhiệt và kiểm tra nhiệt độ giúp máy hoạt động mát và ổn định.', '0.00', 'active', 0, 'Từ 150.000₫');
INSERT INTO `services` (`id`, `name`, `slug`, `description`, `price`, `status`, `sort_order`, `price_label`) VALUES (8, 'Nâng cấp & sửa chữa', 'initial-service-3', 'Kiểm tra, chẩn đoán và nâng cấp RAM, SSD, card đồ họa theo đúng nhu cầu sử dụng.', '0.00', 'active', 0, 'Báo giá trước khi thực hiện');

-- --------------------------------------------------------
-- Table structure for `site_media`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `site_media`;
CREATE TABLE `site_media` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uploaded_by` bigint unsigned NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `mime_type` varchar(80) NOT NULL DEFAULT '',
  `size_bytes` bigint unsigned NOT NULL DEFAULT '0',
  `status` enum('published','hidden') NOT NULL DEFAULT 'published',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_media_path` (`file_path`),
  KEY `fk_media_user` (`uploaded_by`),
  CONSTRAINT `fk_media_user` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `site_media` (4 rows)
INSERT INTO `site_media` (`id`, `uploaded_by`, `title`, `description`, `file_path`, `mime_type`, `size_bytes`, `status`) VALUES (1, 2, 'Ảnh chụp màn hình 2026-10-02 091032.png', 'Ảnh tải lên', '/uploads/site/653812e945320b69c5a6f4f48a085604.png', 'image/png', 266949, 'published');
INSERT INTO `site_media` (`id`, `uploaded_by`, `title`, `description`, `file_path`, `mime_type`, `size_bytes`, `status`) VALUES (2, 2, 'Góc công nghệ 1', 'Ảnh biên tập · Unsplash', '/assets/images/news-1.jpg', '', 0, 'published');
INSERT INTO `site_media` (`id`, `uploaded_by`, `title`, `description`, `file_path`, `mime_type`, `size_bytes`, `status`) VALUES (3, 2, 'Góc công nghệ 2', 'Ảnh biên tập · Unsplash', '/assets/images/news-2.jpg', '', 0, 'published');
INSERT INTO `site_media` (`id`, `uploaded_by`, `title`, `description`, `file_path`, `mime_type`, `size_bytes`, `status`) VALUES (4, 2, 'Góc công nghệ 3', 'Ảnh biên tập · Unsplash', '/assets/images/news-3.jpg', '', 0, 'published');

-- --------------------------------------------------------
-- Table structure for `site_settings`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `site_settings`;
CREATE TABLE `site_settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `title` varchar(150) NOT NULL DEFAULT '',
  `status` enum('published','hidden') NOT NULL DEFAULT 'published',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_site_settings_key` (`setting_key`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for `site_settings` (20 rows)
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (1, 'shipping_fee', '30000', 'Phí giao hàng', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (2, 'shipping_free_from', '2000000', 'Ngưỡng miễn phí giao hàng', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (3, 'setting-phone', '1800 6868', 'Hotline', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (4, 'setting-email', 'hello@techzone.vn', 'Email hỗ trợ', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (5, 'setting-hours', '08:30 – 21:00, Thứ 2 – Chủ nhật', 'Giờ làm việc', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (8, 'hero-price', '18990000', 'Giá banner', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (9, 'sale-ends-at', '2026-12-01T13:04:43+00:00', 'Thời điểm kết thúc ưu đãi', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (10, 'brand-name', 'TechZone', 'Tên thương hiệu', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (11, 'brand-logo', '/assets/favicon.svg', 'Logo', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (12, 'home-intro', 'Đồng hành cùng mọi đam mê của bạn', 'Giới thiệu trang chủ', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (13, 'hero-eyebrow', 'PC GAMING THẾ HỆ MỚI', 'Nhãn banner', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (14, 'hero-title', 'Hiệu năng đỉnh cao. Bứt phá mọi giới hạn.', 'Tiêu đề banner', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (15, 'hero-description', 'Cấu hình mạnh mẽ. Thiết kế ấn tượng. Sẵn sàng cho mọi trận đấu.', 'Mô tả banner', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (16, 'hero-image', '/assets/images/hero-pc.webp', 'Ảnh banner', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (17, 'hero-cta-label', 'Khám phá ngay', 'Nhãn CTA', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (18, 'hero-cta-url', '/products?category=pc', 'Đường dẫn CTA', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (19, 'about-title', 'Công nghệ cho mọi đam mê', 'Tiêu đề giới thiệu', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (20, 'about-intro', 'Chúng tôi tin rằng mỗi cấu hình đều bắt đầu từ một câu chuyện.', 'Mô tả giới thiệu', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (21, 'about-image', '/assets/images/pc-gaming.webp', 'Ảnh giới thiệu', 'published');
INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `title`, `status`) VALUES (25, 'setting-address', '123 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh', 'Địa chỉ', 'published');

-- --------------------------------------------------------
-- Table structure for `user_favorites`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `user_favorites`;
CREATE TABLE `user_favorites` (
  `user_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`product_id`),
  KEY `fk_favorites_product` (`product_id`),
  CONSTRAINT `fk_favorites_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for `users`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(254) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text,
  `avatar_path` varchar(255) DEFAULT NULL,
  `role` enum('member','admin') NOT NULL DEFAULT 'member',
  `status` enum('active','locked','disabled') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_status_role` (`status`,`role`),
  KEY `idx_users_created` (`created_at`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

SET FOREIGN_KEY_CHECKS = 1;

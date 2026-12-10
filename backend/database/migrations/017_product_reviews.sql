ALTER TABLE comments
    MODIFY COLUMN article_id BIGINT UNSIGNED NULL,
    ADD COLUMN product_id BIGINT UNSIGNED NULL AFTER article_id,
    ADD COLUMN rating TINYINT UNSIGNED NULL AFTER content,
    ADD KEY idx_comments_product_status (product_id, status, created_at, id),
    ADD CONSTRAINT fk_comments_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    ADD CONSTRAINT chk_comments_target CHECK ((article_id IS NOT NULL AND product_id IS NULL) OR (article_id IS NULL AND product_id IS NOT NULL)),
    ADD CONSTRAINT chk_comments_rating CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));

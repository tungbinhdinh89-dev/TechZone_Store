ALTER TABLE carts
    ADD processing_status ENUM('unprocessed','processing','processed') NOT NULL DEFAULT 'unprocessed',
    ADD processing_by BIGINT UNSIGNED NULL,
    ADD processing_updated_at DATETIME NULL,
    ADD revision BIGINT UNSIGNED NOT NULL DEFAULT 0,
    ADD KEY idx_carts_processing (processing_status, updated_at, id),
    ADD CONSTRAINT fk_carts_processing_user FOREIGN KEY (processing_by) REFERENCES users(id) ON DELETE RESTRICT;

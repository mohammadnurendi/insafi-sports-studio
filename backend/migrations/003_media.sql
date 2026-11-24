-- Public site images (catalogue, portfolio, banners). Uploaded by super admins only.
-- The untouched original stays private on disk (for print/archive); only re-encoded, metadata-free variants are public.
-- Files: DATA_DIR/media/originals/<id>, DATA_DIR/media/public/<hash>/<width>.<webp|avif>. `hash` is content-derived.

CREATE TABLE media (
  id            CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  hash          CHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  original_name VARCHAR(200) NOT NULL,
  original_mime VARCHAR(30)  NOT NULL,
  original_bytes INT UNSIGNED NOT NULL,
  width         INT UNSIGNED NOT NULL,
  height        INT UNSIGNED NOT NULL,
  -- Comma-separated widths of the generated variants, e.g. "480,960,1600".
  widths        VARCHAR(60)  NOT NULL,
  alt           VARCHAR(300) NOT NULL,
  created_by    INT UNSIGNED NULL,
  created_at    DATETIME(3)  NOT NULL,
  deleted_at    DATETIME(3)  NULL,
  PRIMARY KEY (id),
  KEY idx_media_hash (hash),
  KEY idx_media_created (created_at),
  CONSTRAINT fk_media_user FOREIGN KEY (created_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

GRANT SELECT, INSERT, UPDATE ON media TO {{app_account}};

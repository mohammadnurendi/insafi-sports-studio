-- Tahap 5: website content (CMS) with draft -> publish and full version history, plus price-configuration history.
-- Prices are NOT stored here: the order configuration (settings.config) is the single source for orders and the website.

CREATE TABLE content_items (
  id                 CHAR(36)    CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  type               VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  slug               VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  sort_order         INT          NOT NULL DEFAULT 0,
  -- The newest revision is the draft; it is "unpublished changes" while it differs from published_revision.
  latest_revision    INT UNSIGNED NOT NULL,
  published_revision INT UNSIGNED NULL,
  published_at       DATETIME(3)  NULL,
  published_by       INT UNSIGNED NULL,
  archived_at        DATETIME(3)  NULL,
  created_at         DATETIME(3)  NOT NULL,
  updated_at         DATETIME(3)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_content_type_slug (type, slug),
  KEY ix_content_type_sort (type, sort_order),
  CONSTRAINT fk_content_published_by FOREIGN KEY (published_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Append-only: every saved draft is a new row; nothing is ever changed or removed.
CREATE TABLE content_revisions (
  item_id     CHAR(36)     CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  revision    INT UNSIGNED NOT NULL,
  data        LONGTEXT     NOT NULL CHECK (JSON_VALID(data)),
  created_by  INT UNSIGNED NULL,
  created_at  DATETIME(3)  NOT NULL,
  note        VARCHAR(200) NOT NULL DEFAULT '',
  PRIMARY KEY (item_id, revision),
  CONSTRAINT fk_content_revisions_item FOREIGN KEY (item_id) REFERENCES content_items (id),
  CONSTRAINT fk_content_revisions_user FOREIGN KEY (created_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Append-only copy of the price/order configuration each time it is saved (restore = save an old copy again).
CREATE TABLE settings_revisions (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  config      LONGTEXT     NOT NULL CHECK (JSON_VALID(config)),
  created_by  INT UNSIGNED NULL,
  created_at  DATETIME(3)  NOT NULL,
  note        VARCHAR(200) NOT NULL DEFAULT '',
  PRIMARY KEY (id),
  KEY ix_settings_revisions_created (created_at),
  CONSTRAINT fk_settings_revisions_user FOREIGN KEY (created_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

GRANT SELECT, INSERT, UPDATE ON content_items      TO {{app_account}};
GRANT SELECT, INSERT         ON content_revisions  TO {{app_account}};
GRANT SELECT, INSERT         ON settings_revisions TO {{app_account}};

-- Orders, customers, payments, files, activity feed, counters, settings (ported from the SQLite dashboard).
-- Timestamps stay ISO-8601 text and dates 'YYYY-MM-DD' text, exactly as the ported code writes and compares them.
-- Money is BIGINT rupiah. `data` holds the order document (JSON text) and `settings.value` the pricing config.

CREATE TABLE customers (
  id          VARCHAR(36)  NOT NULL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  contact     VARCHAR(200) NOT NULL DEFAULT '',
  phone       VARCHAR(200) NOT NULL DEFAULT '',
  address     VARCHAR(1000) NOT NULL DEFAULT '',
  email       VARCHAR(200) NOT NULL DEFAULT '',
  note        VARCHAR(3000) NOT NULL DEFAULT '',
  category    VARCHAR(100) NOT NULL DEFAULT 'Tim olahraga',
  version     INT          NOT NULL DEFAULT 1,
  created_at  VARCHAR(30)  NOT NULL,
  updated_at  VARCHAR(30)  NOT NULL,
  KEY customers_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id             VARCHAR(36)  NOT NULL PRIMARY KEY,
  ref            VARCHAR(100) NOT NULL,
  invoice_ref    VARCHAR(100) NOT NULL,
  customer_id    VARCHAR(36)  NULL,
  customer_name  VARCHAR(100) NOT NULL,
  order_date     VARCHAR(10)  NOT NULL,
  target_finish  VARCHAR(10)  NOT NULL DEFAULT '',
  target_ship    VARCHAR(10)  NOT NULL DEFAULT '',
  stage          VARCHAR(20)  NOT NULL DEFAULT 'baru',
  qty            INT          NOT NULL,
  subtotal       BIGINT       NOT NULL,
  total          BIGINT       NOT NULL,
  data           LONGTEXT     NOT NULL,
  version        INT          NOT NULL DEFAULT 1,
  created_at     VARCHAR(30)  NOT NULL,
  updated_at     VARCHAR(30)  NOT NULL,
  deleted_at     VARCHAR(30)  NULL,
  UNIQUE KEY orders_ref_unique (ref),
  UNIQUE KEY orders_invoice_ref_unique (invoice_ref),
  KEY orders_stage (stage),
  KEY orders_finish (target_finish),
  KEY orders_customer (customer_id),
  CONSTRAINT orders_customer_fk FOREIGN KEY (customer_id) REFERENCES customers (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE payments (
  id          VARCHAR(80)  NOT NULL PRIMARY KEY,
  order_id    VARCHAR(36)  NOT NULL,
  amount      BIGINT       NOT NULL,
  date        VARCHAR(10)  NOT NULL,
  method      VARCHAR(100) NOT NULL,
  note        VARCHAR(1000) NOT NULL DEFAULT '',
  proof_id    VARCHAR(36)  NULL,
  created_at  VARCHAR(30)  NOT NULL,
  voided_at   VARCHAR(30)  NULL,
  KEY payments_order (order_id),
  CONSTRAINT payments_order_fk FOREIGN KEY (order_id) REFERENCES orders (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Private files only (customer designs, payment proofs). The bytes live on disk under DATA_DIR/private/<id>.
CREATE TABLE attachments (
  id           VARCHAR(36)  NOT NULL PRIMARY KEY,
  order_id     VARCHAR(36)  NULL,
  name         VARCHAR(200) NOT NULL,
  mime         VARCHAR(100) NOT NULL,
  bytes        INT          NOT NULL,
  kind         VARCHAR(30)  NOT NULL DEFAULT 'design',
  storage_key  VARCHAR(100) NOT NULL,
  created_at   VARCHAR(30)  NOT NULL,
  deleted_at   VARCHAR(30)  NULL,
  UNIQUE KEY attachments_storage_key_unique (storage_key),
  KEY attachments_order (order_id),
  CONSTRAINT attachments_order_fk FOREIGN KEY (order_id) REFERENCES orders (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE activity (
  id          VARCHAR(36)  NOT NULL PRIMARY KEY,
  order_id    VARCHAR(36)  NULL,
  title       VARCHAR(200) NOT NULL,
  detail      VARCHAR(1000) NOT NULL DEFAULT '',
  created_at  VARCHAR(30)  NOT NULL,
  KEY activity_time (created_at),
  CONSTRAINT activity_order_fk FOREIGN KEY (order_id) REFERENCES orders (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE counters (
  `key`   VARCHAR(100) NOT NULL PRIMARY KEY,
  `value` INT          NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE settings (
  `key`       VARCHAR(100) NOT NULL PRIMARY KEY,
  `value`     LONGTEXT     NOT NULL,
  updated_at  VARCHAR(30)  NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Least privilege: nothing is hard-deleted except customers without any order history.
GRANT SELECT, INSERT, UPDATE, DELETE ON customers   TO {{app_account}};
GRANT SELECT, INSERT, UPDATE         ON orders      TO {{app_account}};
GRANT SELECT, INSERT, UPDATE         ON payments    TO {{app_account}};
GRANT SELECT, INSERT, UPDATE         ON attachments TO {{app_account}};
GRANT SELECT, INSERT                 ON activity    TO {{app_account}};
GRANT SELECT, INSERT, UPDATE         ON counters    TO {{app_account}};
GRANT SELECT, INSERT, UPDATE         ON settings    TO {{app_account}};

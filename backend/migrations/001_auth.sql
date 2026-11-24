-- Accounts, sessions, 2FA recovery codes, audit log.
-- MariaDB 10.4 compatible. {{app_account}} is replaced by the runner with the runtime DB account.

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  role ENUM('super_admin', 'cs') NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  -- AES-256-GCM (iv | tag | ciphertext) with TOTP_ENC_KEY; NULL = 2FA not set up.
  totp_secret_enc VARBINARY(255) NULL,
  -- Last accepted TOTP time step; codes at or before it are rejected (no replay).
  totp_last_step BIGINT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  failed_login_count INT UNSIGNED NOT NULL DEFAULT 0,
  locked_until DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessions (
  -- SHA-256 of the 256-bit cookie token; the token itself is never stored.
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL,
  last_seen_at DATETIME(3) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  revoked_at DATETIME(3) NULL,
  ip VARCHAR(45) NOT NULL,
  user_agent VARCHAR(255) NOT NULL,
  PRIMARY KEY (token_hash),
  KEY ix_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE recovery_codes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  code_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  used_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_recovery_codes (user_id, code_hash),
  CONSTRAINT fk_recovery_codes_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_at DATETIME(3) NOT NULL,
  actor_user_id INT UNSIGNED NULL,
  action VARCHAR(64) NOT NULL,
  entity VARCHAR(64) NULL,
  entity_id VARCHAR(64) NULL,
  ip VARCHAR(45) NULL,
  details JSON NULL,
  PRIMARY KEY (id),
  KEY ix_audit_log_created (created_at),
  KEY ix_audit_log_actor (actor_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Runtime account: table-level grants only. No DELETE anywhere; audit_log is append-only.
GRANT SELECT, INSERT, UPDATE ON users TO {{app_account}};
GRANT SELECT, INSERT, UPDATE ON sessions TO {{app_account}};
GRANT SELECT, INSERT, UPDATE ON recovery_codes TO {{app_account}};
GRANT SELECT, INSERT ON audit_log TO {{app_account}};

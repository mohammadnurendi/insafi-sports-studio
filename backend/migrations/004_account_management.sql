-- Accounts created or reset by a super admin get a generated password the person must replace at first login.
ALTER TABLE users ADD COLUMN must_change_password TINYINT(1) NOT NULL DEFAULT 0 AFTER is_active;

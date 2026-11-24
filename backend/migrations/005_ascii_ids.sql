-- Ids are exact, case-sensitive bytes (like media.id in 003). With utf8mb4_unicode_ci, 'ABC' = 'abc' and trailing
-- spaces were ignored, so an id in other letter case matched the real row and two payment ids differing only in case
-- collided. Foreign keys need the same collation on both sides, so they are dropped, the columns converted, and the
-- keys restored. Done before any production data exists; ids are UUIDs / [A-Za-z0-9-], so the ascii conversion is lossless.

ALTER TABLE orders      DROP FOREIGN KEY orders_customer_fk;
ALTER TABLE payments    DROP FOREIGN KEY payments_order_fk;
ALTER TABLE attachments DROP FOREIGN KEY attachments_order_fk;
ALTER TABLE activity    DROP FOREIGN KEY activity_order_fk;

ALTER TABLE customers
  MODIFY id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL;
ALTER TABLE orders
  MODIFY id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  MODIFY customer_id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL;
ALTER TABLE payments
  MODIFY id VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  MODIFY order_id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  MODIFY proof_id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL;
ALTER TABLE attachments
  MODIFY id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  MODIFY order_id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL;
ALTER TABLE activity
  MODIFY id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  MODIFY order_id VARCHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL;

ALTER TABLE orders      ADD CONSTRAINT orders_customer_fk   FOREIGN KEY (customer_id) REFERENCES customers (id);
ALTER TABLE payments    ADD CONSTRAINT payments_order_fk    FOREIGN KEY (order_id)    REFERENCES orders (id);
ALTER TABLE attachments ADD CONSTRAINT attachments_order_fk FOREIGN KEY (order_id)    REFERENCES orders (id);
ALTER TABLE activity    ADD CONSTRAINT activity_order_fk    FOREIGN KEY (order_id)    REFERENCES orders (id);

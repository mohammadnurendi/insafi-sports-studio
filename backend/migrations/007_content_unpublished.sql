-- Remembers that an item was taken off the site on purpose (unpublish/archive), so "publish all drafts" does not bring it
-- back. Cleared by an explicit publish. Covered by the existing table-level grant on content_items.
ALTER TABLE content_items ADD COLUMN unpublished_at DATETIME(3) NULL AFTER published_by;

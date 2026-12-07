ALTER TABLE comments ALTER COLUMN status SET DEFAULT 'approved';
UPDATE comments SET status = 'approved' WHERE status = 'pending';

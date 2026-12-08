CREATE INDEX ix_books_author ON books(author_id);
CREATE INDEX ix_loans_active_due ON loans(due_at) WHERE returned_at IS NULL;

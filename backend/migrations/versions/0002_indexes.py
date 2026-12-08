from alembic import op

revision="0002"
down_revision="0001"
branch_labels=None
depends_on=None

def upgrade() -> None:
    op.create_index("ix_books_author","books",["author_id"])
    op.execute("CREATE INDEX ix_loans_active_due ON loans(due_at) WHERE returned_at IS NULL")

def downgrade() -> None:
    op.drop_index("ix_loans_active_due",table_name="loans")
    op.drop_index("ix_books_author",table_name="books")

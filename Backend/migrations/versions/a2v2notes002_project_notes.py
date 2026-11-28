"""Add project-owned saved notes after the initial v2 schema."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "a2v2notes002"
down_revision = "a1v2init0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "notes",
        sa.Column("id", sa.Uuid(), primary_key=True, server_default=sa.func.gen_random_uuid()),
        sa.Column("project_id", sa.Uuid(), sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("source_message_id", sa.Uuid(), sa.ForeignKey("messages.id", ondelete="SET NULL"), unique=True),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("citations", JSONB(), nullable=False, server_default="[]"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("revision", sa.Integer(), nullable=False, server_default="1"),
        sa.CheckConstraint("btrim(title) <> ''", name="title_nonempty"),
        sa.CheckConstraint("btrim(text) <> ''", name="text_nonempty"),
        sa.CheckConstraint("jsonb_typeof(citations) = 'array'", name="citations_is_array"),
        sa.CheckConstraint("revision >= 1", name="revision_positive"),
    )
    op.create_index("ix_notes_project_activity", "notes", ["project_id", sa.text("updated_at DESC"), sa.text("id DESC")])
    # Appwrite identities are authorized by FastAPI. A hosted database's
    # public REST roles must not inherit access to the new private table.
    op.execute("ALTER TABLE notes ENABLE ROW LEVEL SECURITY")
    op.execute("REVOKE ALL ON TABLE notes FROM PUBLIC")
    op.execute("""
        DO $$ BEGIN
            IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
                REVOKE ALL ON TABLE notes FROM anon;
            END IF;
            IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
                REVOKE ALL ON TABLE notes FROM authenticated;
            END IF;
        END $$
    """)


def downgrade() -> None:
    op.drop_table("notes")

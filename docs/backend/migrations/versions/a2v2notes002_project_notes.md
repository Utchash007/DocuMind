# `migrations/versions/a2v2notes002_project_notes.py`

[Source](../../../../Backend/migrations/versions/a2v2notes002_project_notes.py) · [Backend index](../../README.md)

Revision `a2v2notes002` follows [`a1v2init0001`](a1v2init0001_v2_initial_schema.md). It adds the [saved-note table](../../app/db/models.md#note--notes) and restricts direct client access. The migration creates no notes from application rows; the [authenticated transfer endpoint](../../app/api/notes.md) receives existing notes from the browser that holds them.

### `upgrade() -> None`

No parameters; Alembic supplies the operations context. Returns `None` after issuing the DDL in the migration transaction. PostgreSQL or permission errors propagate to Alembic.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-upgrade"></a>

[Current source: lines 13–44](../../../../Backend/migrations/versions/a2v2notes002_project_notes.py#L13-L44)

```text
  13 | def upgrade() -> None:
  14 |     op.create_table(
  15 |         "notes",
  16 |         sa.Column("id", sa.Uuid(), primary_key=True, server_default=sa.func.gen_random_uuid()),
  17 |         sa.Column("project_id", sa.Uuid(), sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False),
  18 |         sa.Column("source_message_id", sa.Uuid(), sa.ForeignKey("messages.id", ondelete="SET NULL"), unique=True),
  19 |         sa.Column("title", sa.String(120), nullable=False),
  20 |         sa.Column("text", sa.Text(), nullable=False),
  21 |         sa.Column("citations", JSONB(), nullable=False, server_default="[]"),
  22 |         sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
  23 |         sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
  24 |         sa.Column("revision", sa.Integer(), nullable=False, server_default="1"),
  25 |         sa.CheckConstraint("btrim(title) <> ''", name="title_nonempty"),
  26 |         sa.CheckConstraint("btrim(text) <> ''", name="text_nonempty"),
  27 |         sa.CheckConstraint("jsonb_typeof(citations) = 'array'", name="citations_is_array"),
  28 |         sa.CheckConstraint("revision >= 1", name="revision_positive"),
  29 |     )
  30 |     op.create_index("ix_notes_project_activity", "notes", ["project_id", sa.text("updated_at DESC"), sa.text("id DESC")])
  31 |     # Appwrite identities are authorized by FastAPI. A hosted database's
  32 |     # public REST roles must not inherit access to the new private table.
  33 |     op.execute("ALTER TABLE notes ENABLE ROW LEVEL SECURITY")
  34 |     op.execute("REVOKE ALL ON TABLE notes FROM PUBLIC")
  35 |     op.execute("""
  36 |         DO $$ BEGIN
  37 |             IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
  38 |                 REVOKE ALL ON TABLE notes FROM anon;
  39 |             END IF;
  40 |             IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
  41 |                 REVOKE ALL ON TABLE notes FROM authenticated;
  42 |             END IF;
  43 |         END $$
  44 |     """)
```

| Line | Operation |
| --- | --- |
| L13 | Define the forward revision. |
| L14 | Build a table creation operation. |
| L15 | Name the table `notes`. |
| L16 | Give each note a UUID primary key with a server-generated default. |
| L17 | Require an existing project; hard deletion of the project deletes its notes. |
| L18 | Allow one bookmark per non-null source. Message deletion clears just the FK. |
| L19 | Require a title with a database maximum of 120 characters. |
| L20 | Require a Markdown text value. |
| L21 | Default the non-null JSONB citation snapshot to an empty array. |
| L22 | Default the timezone-aware creation timestamp to database time. |
| L23 | Default the timezone-aware modification timestamp likewise. Normal edits refresh it via the ORM. |
| L24 | Start new rows at revision 1. |
| L25 | Reject an empty or space-only title. |
| L26 | Reject an empty or space-only body. The API also checks other whitespace. |
| L27 | Require the top-level JSONB value to be an array. |
| L28 | Require a positive revision. |
| L29 | Issue the table DDL with the specified columns and constraints. |
| L30 | Index the project's newest modifications first, with a descending UUID tiebreaker. |
| L31 | Explain where Appwrite identity authorization takes place. |
| L32 | Explain why public REST roles are restricted separately. |
| L33 | Enable row-level security with no direct-client policies. The database owner retains normal owner access. |
| L34 | Revoke table privileges granted to all PostgreSQL roles through `PUBLIC`. |
| L35 | Send an anonymous SQL block to PostgreSQL. |
| L36 | Open the block. |
| L37 | Check whether the optional `anon` role exists. |
| L38 | Remove its explicit privileges on `notes`. |
| L39 | End the first conditional. |
| L40 | Check whether the optional `authenticated` role exists. |
| L41 | Remove its explicit privileges on `notes`. |
| L42 | End the second conditional. |
| L43 | Close the SQL block. |
| L44 | Execute the completed statement. |

<!-- END LINE WALKTHROUGH -->

### `downgrade() -> None`

No parameters. Drops the table **and its saved notes**; downgrading does not restore browser copies. Existing project and message tables remain. Returns `None`, or propagates the DDL error.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-downgrade"></a>

[Current source: lines 47–48](../../../../Backend/migrations/versions/a2v2notes002_project_notes.py#L47-L48)

```text
  47 | def downgrade() -> None:
  48 |     op.drop_table("notes")
```

| Line | Operation |
| --- | --- |
| L47 | Define the reverse revision. |
| L48 | Drop `notes`; PostgreSQL removes its indexes and constraints with it. |

<!-- END LINE WALKTHROUGH -->

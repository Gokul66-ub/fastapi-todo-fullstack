"""initial todo table

Revision ID: fb50c81dc16e
Revises: 
Create Date: 2026-12-22 10:39:38.126684

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'fb50c81dc16e'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "todos",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(100), nullable=False),
        sa.Column("description", sa.String(), nullable=True),
        sa.Column("completed", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index("ix_todos_id", "todos", ["id"])


def downgrade() -> None:

    op.drop_index("ix_todos_id", table_name="todos")
    op.drop_table("todos")
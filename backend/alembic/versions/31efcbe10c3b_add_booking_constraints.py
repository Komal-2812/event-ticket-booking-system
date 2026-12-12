"""add booking constraints

Revision ID: 31efcbe10c3b
Revises: 5fe8e42b10f6
Create Date: 2026-12-12 17:06:58.027435

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '31efcbe10c3b'
down_revision: Union[str, Sequence[str], None] = '5fe8e42b10f6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None



def upgrade() -> None:
    op.create_check_constraint(
        "ck_bookings_ticket_count_positive",
        "bookings",
        "ticket_count >= 1",
    )

    op.create_check_constraint(
        "ck_bookings_total_price_non_negative",
        "bookings",
        "total_price >= 0",
    )

    op.create_check_constraint(
        "ck_bookings_valid_status",
        "bookings",
        "status IN ('confirmed', 'cancelled')",
    )


def downgrade() -> None:
    op.drop_constraint(
        "ck_bookings_valid_status",
        "bookings",
        type_="check",
    )

    op.drop_constraint(
        "ck_bookings_total_price_non_negative",
        "bookings",
        type_="check",
    )

    op.drop_constraint(
        "ck_bookings_ticket_count_positive",
        "bookings",
        type_="check",
    )


from app.models.user import User


def test_user_model_uses_users_table():
    assert User.__tablename__ == "users"


def test_user_model_has_required_columns():
    expected_columns = {
        "id",
        "name",
        "email",
        "password_hash",
        "role",
        "created_at",
    }

    actual_columns = set(User.__table__.columns.keys())

    assert expected_columns.issubset(actual_columns)


def test_user_email_is_unique():
    email_column = User.__table__.columns["email"]

    assert email_column.unique is True

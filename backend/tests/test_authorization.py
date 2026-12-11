
from unittest.mock import Mock

import pytest
from fastapi import HTTPException

from app.api.dependencies import get_current_admin


def test_customer_is_not_admin():
    customer = Mock()
    customer.role = "customer"

    with pytest.raises(HTTPException) as error:
        get_current_admin(current_user=customer)

    assert error.value.status_code == 403


def test_admin_is_authorized():
    admin = Mock()
    admin.role = "admin"

    result = get_current_admin(current_user=admin)

    assert result is admin

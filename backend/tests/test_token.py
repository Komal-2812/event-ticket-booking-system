import app.core.token as token_service
import pytest
import jwt

from datetime import datetime, timedelta, timezone
from app.core.config import settings
from app.core.token import decode_access_token

def test_create_access_token_function_exists():
    assert callable(token_service.create_access_token)

def test_decode_access_token_function_exists():
    assert callable(token_service.decode_access_token)

def test_created_token_contains_user_identity():
    token = token_service.create_access_token(
        {"sub": "user-123"}
    )

    payload = token_service.decode_access_token(token)

    assert payload["sub"] == "user-123"
    assert "exp" in payload

def test_expired_token_is_rejected():
    expired_payload = {
        "sub": "user-123",
        "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
    }

    expired_token = jwt.encode(
        expired_payload,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )

    with pytest.raises(jwt.ExpiredSignatureError):
        decode_access_token(expired_token)

def test_invalid_token_is_rejected():
    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token("this-is-not-a-valid-jwt")

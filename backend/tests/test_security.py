from app.core.security import hash_password, verify_password


def test_password_is_hashed():
    password = "SecurePass123!"

    hashed_password = hash_password(password)

    assert hashed_password != password
    assert verify_password(password, hashed_password)


def test_wrong_password_is_rejected():
    password = "SecurePass123!"
    hashed_password = hash_password(password)

    assert not verify_password("WrongPassword123!", hashed_password)
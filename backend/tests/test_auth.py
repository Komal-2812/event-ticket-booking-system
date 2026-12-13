def test_register_user_successfully(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Abc",
            "email": "Abc@example.com",
            "password": "SecurePass123!",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Abc"
    assert data["email"] == "Abc@example.com"
    assert data["role"] == "customer"
    assert "id" in data
    assert "password" not in data
    assert "password_hash" not in data


def test_register_user_with_existing_email(client):
    user_data = {
        "name": "Abc",
        "email": "Abc@example.com",
        "password": "SecurePass123!",
    }

    first_response = client.post(
        "/api/auth/register",
        json=user_data,
    )

    second_response = client.post(
        "/api/auth/register",
        json=user_data,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409

def test_login_successfully(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Abc",
            "email": "Abc@example.com",
            "password": "SecurePass123!",
        },
    )

    response = client.post(
        "/api/auth/login",
        data={
            "username": "Abc@example.com",
            "password": "SecurePass123!",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_login_with_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Abc",
            "email": "Abc@example.com",
            "password": "SecurePass123!",
        },
    )

    response = client.post(
        "/api/auth/login",
        data={
            "username": "Abc@example.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401

def test_login_with_unknown_email(client):
    response = client.post(
        "/api/auth/login",
        data={
            "username": "unknown@example.com",
            "password": "SecurePass123!",
        },
    )

    assert response.status_code == 401

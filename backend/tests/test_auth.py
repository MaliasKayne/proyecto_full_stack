from routers.auth import create_reset_token


def test_register_guest_success(client):
    payload = {
        "names": "Laura",
        "surname": "Gomez",
        "document_type": "CC",
        "document_number": "30000003",
        "email": "laura@hotel.com",
        "password": "Password123!",
        "role": "Admin",  # Debe forzarse a guest en /auth/register
    }
    response = client.post("/auth/register", json=payload)

    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "laura@hotel.com"
    assert data["role"] == "guest"
    assert data["disabled"] is False


def test_register_duplicate_email_fails(client, guest_user):
    payload = {
        "names": "Otro",
        "surname": "Usuario",
        "document_type": "CC",
        "document_number": "99999999",
        "email": guest_user.email,
        "password": "Password123!",
    }
    response = client.post("/auth/register", json=payload)

    assert response.status_code == 400
    assert "email" in response.json()["detail"].lower()


def test_login_success(client, guest_user):
    response = client.post(
        "/auth/login",
        data={"username": guest_user.email, "password": "Guest123!"},
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password_fails(client, guest_user):
    response = client.post(
        "/auth/login",
        data={"username": guest_user.email, "password": "WrongPassword"},
    )

    assert response.status_code == 400


def test_login_unregistered_email_fails(client):
    response = client.post(
        "/auth/login",
        data={"username": "noexiste@hotel.com", "password": "Password123!"},
    )

    assert response.status_code == 400


def test_forgot_password_returns_generic_message(client, guest_user):
    response = client.post("/auth/forgot-password", json={"email": guest_user.email})

    assert response.status_code == 200
    assert "message" in response.json()


def test_reset_password_success_and_login_with_new_password(client, guest_user):
    token = create_reset_token(guest_user.email)
    response = client.post(
        "/auth/reset-password",
        json={"token": token, "new_password": "NewPassword456!"},
    )

    assert response.status_code == 200

    login_response = client.post(
        "/auth/login",
        data={"username": guest_user.email, "password": "NewPassword456!"},
    )
    assert login_response.status_code == 200


def test_reset_password_with_invalid_token_fails(client):
    response = client.post(
        "/auth/reset-password",
        json={"token": "invalid.token.value", "new_password": "NewPassword456!"},
    )

    assert response.status_code == 400

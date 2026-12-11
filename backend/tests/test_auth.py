import pytest

from sqlalchemy import select
from app.models.user import User, UserRole


def registration_data():
    return {
        "name": "Test User",
        "email": "test@example.com",
        "password": "Password123"
    }


def test_register_user(client):
    response = client.post(
        "/api/auth/register",
        json=registration_data()
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Test User"
    assert data["email"] == "test@example.com"
    assert data["role"] == "USER"
    assert "id" in data
    assert "password" not in data
    assert "password_hash" not in data


def test_duplicate_email(client):
    first = client.post(
        "/api/auth/register",
        json=registration_data()
    )

    assert first.status_code == 201

    response = client.post(
        "/api/auth/register",
        json=registration_data()
    )

    assert response.status_code == 409


@pytest.mark.parametrize("email", [
    "invalid-email",
    "test@",
    ""
])
def test_invalid_email(client, email):
    data = registration_data()
    data["email"] = email

    response = client.post(
        "/api/auth/register",
        json=data
    )

    assert response.status_code == 422


def test_short_password(client):
    data = registration_data()
    data["password"] = "123"

    response = client.post(
        "/api/auth/register",
        json=data
    )

    assert response.status_code == 422


def test_missing_required_field(client):
    data = registration_data()
    del data["email"]

    response = client.post(
        "/api/auth/register",
        json=data
    )

    assert response.status_code == 422


def test_password_is_hashed(client, db_session):
    response = client.post(
        "/api/auth/register",
        json=registration_data()
    )

    assert response.status_code == 201

    user = db_session.scalar(
        select(User).where(
            User.email == "test@example.com"
        )
    )

    assert user is not None
    assert user.password_hash != "Password123"
    assert user.password_hash.startswith("$argon2id$")


def test_cannot_register_as_admin(client, db_session):
    data = registration_data()
    data["role"] = "ADMIN"

    response = client.post(
        "/api/auth/register",
        json=data
    )

    assert response.status_code == 422

    user = db_session.scalar(
        select(User).where(
            User.email == data["email"]
        )
    )

    assert user is None

    import jwt

from app.core.config import settings


def test_login_success(client):
    client.post(
        "/api/auth/register",
        json=registration_data()
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password(client):
    client.post(
        "/api/auth/register",
        json=registration_data()
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "WrongPassword123"
        }
    )

    assert response.status_code == 401


def test_login_unregistered_email(client):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "unknown@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 401


def test_login_invalid_email(client):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "invalid-email",
            "password": "Password123"
        }
    )

    assert response.status_code == 422


def test_login_missing_password(client):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com"
        }
    )

    assert response.status_code == 422


def test_jwt_token_claims(client):
    registration = client.post(
        "/api/auth/register",
        json=registration_data()
    )

    assert registration.status_code == 201

    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 200

    token = response.json()["access_token"]

    payload = jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.ALGORITHM]
    )

    assert payload["sub"] == registration.json()["id"]
    assert payload["role"] == "USER"
    assert "exp" in payload
    assert "iat" in payload
import uuid
from datetime import datetime, timedelta, timezone

import jwt
import pytest

from fastapi import Depends

from app.main import app
from app.core.config import settings
from app.models.user import User, UserRole
from app.dependencies.auth import (
    get_current_user,
    require_admin
)


@pytest.fixture
def protected_client(client):

    original_routes = list(app.router.routes)

    @app.get("/test/protected")
    def protected_route(
        user: User = Depends(get_current_user)
    ):
        return {"email": user.email}

    @app.get("/test/admin")
    def admin_route(
        user: User = Depends(require_admin)
    ):
        return {"role": user.role.value}

    try:
        yield client
    finally:
        app.router.routes[:] = original_routes


def get_token(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "password": "Password123"
        }
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 200

    return response.json()["access_token"]


def test_protected_route_without_token(protected_client):
    response = protected_client.get("/test/protected")

    assert response.status_code == 401


def test_protected_route_invalid_token(protected_client):
    response = protected_client.get(
        "/test/protected",
        headers={
            "Authorization": "Bearer invalid-token"
        }
    )

    assert response.status_code == 401


def test_protected_route_valid_token(protected_client):
    token = get_token(protected_client)

    response = protected_client.get(
        "/test/protected",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["email"] == "test@example.com"


def test_expired_token(protected_client):
    now = datetime.now(timezone.utc)

    token = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "iat": now - timedelta(hours=2),
            "exp": now - timedelta(hours=1)
        },
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )

    response = protected_client.get(
        "/test/protected",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 401


def test_user_cannot_access_admin_route(protected_client):
    token = get_token(protected_client)

    response = protected_client.get(
        "/test/admin",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_admin_can_access_admin_route(
    protected_client,
    db_session
):
    get_token(protected_client)

    user = db_session.query(User).filter_by(
        email="test@example.com"
    ).one()

    user.role = UserRole.ADMIN
    db_session.commit()

    response = protected_client.post(
        "/api/auth/login",
        json={
            "email": "test@example.com",
            "password": "Password123"
        }
    )

    assert response.status_code == 200

    token = response.json()["access_token"]

    response = protected_client.get(
        "/test/admin",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["role"] == "ADMIN"
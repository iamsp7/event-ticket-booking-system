import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool
from app.core.config import settings
from app.db.database import Base, get_db
from app.models.user import User
from app.main import app
from app.models.event import Event
from app.models.user import UserRole
from app.models.booking import Booking

from app.core.security import (
    hash_password,
    create_access_token
)

test_engine = create_engine(
    settings.TEST_DATABASE_URL,
    poolclass=NullPool
)

TestingSessionLocal = sessionmaker(
    bind=test_engine,
    autocommit=False,
    autoflush=False
)

@pytest.fixture
def normal_user(db_session):
    user = User(
        name="Normal User",
        email="user@example.com",
        password_hash=hash_password("Password123"),
        role=UserRole.USER
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    return user


@pytest.fixture
def admin_user(db_session):
    user = User(
        name="Admin User",
        email="admin@example.com",
        password_hash=hash_password("Password123"),
        role=UserRole.ADMIN
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    return user


@pytest.fixture
def user_headers(normal_user):
    token = create_access_token(
        str(normal_user.id),
        normal_user.role.value
    )

    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(admin_user):
    token = create_access_token(
        str(admin_user.id),
        admin_user.role.value
    )

    return {"Authorization": f"Bearer {token}"}

    
@pytest.fixture
def db_session():
    assert test_engine.url.database == "event_booking_test_db"
    assert test_engine.url.database != settings.DATABASE_URL.rsplit("/", 1)[-1]

    Base.metadata.create_all(bind=test_engine)

    session = TestingSessionLocal()

    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def client(db_session):

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
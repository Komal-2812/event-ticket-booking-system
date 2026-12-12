
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database.dependencies import get_db

from app.models.base import Base
from app.models.user import User
from app.models.event import Event
from app.models.booking import Booking

from app.core.security import hash_password
from app.core.token import create_access_token


# In-memory SQLite database used only for testing.
TEST_DATABASE_URL = "sqlite://"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
)


@pytest.fixture
def client():
    # Create database tables before each test.
    Base.metadata.create_all(bind=test_engine)

    # Override the application's database dependency.
    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    # Remove the dependency override.
    app.dependency_overrides.clear()

    # Clean up the test database after each test.
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def admin_token(client):
    db = TestingSessionLocal()

    try:
        admin = User(
            name="Test Admin",
            email="admin@example.com",
            password_hash=hash_password("AdminPass123"),
            role="admin",
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        token = create_access_token(
            data={
                "sub": str(admin.id),
                "role": admin.role,
            }
        )

        return token

    finally:
        db.close()


@pytest.fixture
def customer_token(client):
    db = TestingSessionLocal()

    try:
        customer = User(
            name="Test Customer",
            email="customer@example.com",
            password_hash=hash_password("CustomerPass123"),
            role="customer",
        )

        db.add(customer)
        db.commit()
        db.refresh(customer)

        token = create_access_token(
            data={
                "sub": str(customer.id),
                "role": customer.role,
            }
        )

        return token

    finally:
        db.close()

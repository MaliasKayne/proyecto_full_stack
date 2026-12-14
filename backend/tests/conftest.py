import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.dialects.postgresql import JSON as PG_JSON, JSONB
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from core.security import create_access_token, hash_password
from db.database import Base, get_bd
from models.config_models import SiteConfig  # noqa: F401
from models.gallery_model import GalleryImage  # noqa: F401
from models.room_model import Room
from models.user_model import User
from routers import auth, config, gallery, rooms, users
from services import media_service


# Permite compilar columnas JSON/JSONB de PostgreSQL en SQLite en memoria
@compiles(JSONB, "sqlite")
def compile_jsonb_sqlite(type_, compiler, **kw):
    return "JSON"


@compiles(PG_JSON, "sqlite")
def compile_json_sqlite(type_, compiler, **kw):
    return "JSON"


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def temp_upload_dir(tmp_path, monkeypatch):
    upload_dir = tmp_path / "images"
    upload_dir.mkdir(parents=True, exist_ok=True)
    monkeypatch.setattr(media_service, "UPLOAD_DIR", upload_dir)
    return upload_dir


@pytest.fixture()
def client(db_session, temp_upload_dir):
    app = FastAPI()
    app.include_router(config.router)
    app.include_router(users.router)
    app.include_router(auth.router)
    app.include_router(rooms.router)
    app.include_router(gallery.router)

    def override_get_bd():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_bd] = override_get_bd

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def admin_user(db_session):
    user = User(
        names="Admin",
        surname="Hotel",
        document_type="CC",
        document_number="10000001",
        email="admin@hotel.com",
        role="Admin",
        disabled=False,
        password=hash_password("Admin123!"),
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def guest_user(db_session):
    user = User(
        names="Juan",
        surname="Perez",
        document_type="CC",
        document_number="20000002",
        email="guest@hotel.com",
        role="guest",
        disabled=False,
        password=hash_password("Guest123!"),
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def admin_headers(admin_user):
    token = create_access_token({"sub": admin_user.email})
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def guest_headers(guest_user):
    token = create_access_token({"sub": guest_user.email})
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def sample_room(db_session, admin_user):
    room = Room(
        room_number="101",
        type="Suite",
        description="Habitacion con vista panoramica",
        price_per_night=250000,
        capacity=2,
        amenities=["WiFi", "Aire Acondicionado", "TV"],
        status="disponible",
        images=[],
        created_by=admin_user.email,
        updated_by=admin_user.email,
    )
    db_session.add(room)
    db_session.commit()
    db_session.refresh(room)
    return room

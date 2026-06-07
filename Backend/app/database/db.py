from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from .config import settings

# Use DATABASE_URL directly if provided (Neon requires ?sslmode=require)
# Otherwise build from individual vars (local/Docker)
if settings.DATABASE_URL:
    DATABASE_URL = settings.DATABASE_URL
else:
    DATABASE_URL = (
        f"postgresql://{settings.DB_USER}:"
        f"{settings.DB_PASSWORD}@"
        f"{settings.DB_HOST}:"
        f"{settings.DB_PORT}/"
        f"{settings.DB_NAME}"
    )

# connect_args only needed for SQLite; for postgres leave empty
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,   # reconnects if connection dropped (important for Neon)
    pool_recycle=300,     # recycle connections every 5 min
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
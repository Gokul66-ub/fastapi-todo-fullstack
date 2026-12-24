from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from config import DATABASE_URL


# Create Engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)


# Session Factory
session_local = sessionmaker(
    bind=engine,
    autoflush=False
)


class Base(DeclarativeBase):
    pass


# Database Dependency
def get_db():

    db = session_local()

    try:
        yield db

    finally:
        db.close()
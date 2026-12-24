from sqlalchemy import create_engine
from sqlalchemy.orm import Session,sessionmaker,DeclarativeBase

from dotenv import load_dotenv
import os

load_dotenv()

db_url=os.getenv("DATABASE_URL")


# Create Engine

engine=create_engine(db_url)

# Session Factory

session_local=sessionmaker(bind=engine,autoflush=False)

class Base(DeclarativeBase):
    pass


# Database Dependency


def get_db():

    db=session_local()

    try:
        yield db

    finally:
        db.close()
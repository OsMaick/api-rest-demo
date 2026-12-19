from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
import os


class Base(DeclarativeBase):
    pass


def create_database(url: str):
    options = {"check_same_thread": False} if url.startswith("sqlite") else {}
    engine = create_engine(url, connect_args=options)
    return engine, sessionmaker(bind=engine, expire_on_commit=False)


engine, SessionLocal = create_database(
    os.getenv("DATABASE_URL", "sqlite:///./catalog.sqlite3")
)


def get_session():
    with SessionLocal() as session:
        yield session

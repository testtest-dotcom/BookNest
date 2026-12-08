import os
import pytest
from fastapi.testclient import TestClient
from app.main import create_app
from app.database import session_factory
from app.models import User

pytestmark=pytest.mark.skipif(not os.getenv("DATABASE_URL"),reason="PostgreSQL integration environment not configured")


def test_database_crud_and_loan() -> None:
    with TestClient(create_app(True)) as client:
        a=client.post("/api/v1/authors",json={"name":"ORM test"})
        assert a.status_code==201
        author_id=a.json()["id"]
        b=client.post("/api/v1/books",json={"title":"ORM test book","author_id":author_id,"isbn":"9781111111111","genre":"science","year":2024,"copies":1})
        assert b.status_code==201,b.text
        book_id=b.json()["id"]
        assert client.get("/api/v1/books",params={"q":"ORM test","genre":"science"}).json()["total"]==1
        with session_factory()() as db:
            user=User(email="orm-test@example.invalid",password_hash="disabled",role="member")
            db.add(user)
            db.commit()
            uid=user.id
        payload={"book_id":book_id,"user_id":uid,"days":7}
        assert client.post("/api/v1/loans",json=payload).status_code==201
        assert client.post("/api/v1/loans",json=payload).status_code==409
        assert client.get(f"/api/v1/books/{book_id}").json()["available"] is False
        assert client.delete(f"/api/v1/books/{book_id}").status_code==409

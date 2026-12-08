import pytest
from fastapi.testclient import TestClient
from app.main import create_app


@pytest.fixture
def client():
    with TestClient(create_app()) as c:
        yield c


def book():
    return {"title":"Тестовая книга","author_id":1,"isbn":"9781234567890","genre":"science","year":2020,"copies":2}


def test_health(client):
    assert client.get("/health").json() == {"status":"ok"}


def test_list(client):
    result=client.get("/api/v1/books",params={"size":1}).json()
    assert result["total"]==2 and len(result["items"])==1


def test_create(client):
    assert client.post("/api/v1/books",json=book()).status_code==201


def test_duplicate(client):
    client.post("/api/v1/books",json=book())
    assert client.post("/api/v1/books",json=book()).status_code==409


def test_invalid(client):
    assert client.post("/api/v1/books",json=book()|{"year":0}).status_code==422


def test_missing(client):
    assert client.get("/api/v1/books/999").status_code==404


def test_patch(client):
    result=client.patch("/api/v1/books/1",json={"copies":0})
    assert result.status_code==200 and result.json()["available"] is False


def test_delete(client):
    response=client.delete("/api/v1/books/1")
    assert response.status_code==204 and response.content==b""
    assert client.get("/api/v1/books/1").status_code==404


def test_author(client):
    response=client.post("/api/v1/authors",json={"name":"Тестовый автор"})
    id=response.json()["id"]
    assert response.status_code==201
    assert client.patch(f"/api/v1/authors/{id}",json={"name":"Новое имя"}).status_code==200
    assert client.delete(f"/api/v1/authors/{id}").status_code==204


def test_author_books(client):
    assert client.get("/api/v1/authors/1/books").json()["total"]==1

import os
from uuid import uuid4
import pytest
from fastapi.testclient import TestClient
from app.main import create_app
from app.database import session_factory, settings
from app.models import User
from app.core.security import hash_password

pytestmark=pytest.mark.skipif(not os.getenv("DATABASE_URL"),reason="PostgreSQL required")


def test_roles_and_ownership(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("SECRET_KEY","x"*48)
    settings.cache_clear()
    suffix=uuid4().hex
    password="Testpass123"
    with session_factory()() as db:
        staff=User(email=f"staff{suffix}@example.com",password_hash=hash_password(password),role="librarian",active=True)
        db.add(staff)
        db.commit()
        email=staff.email
    with TestClient(create_app(True,secure=True)) as c:
        data={"email":f"member{suffix}@example.com","password":password}
        r=c.post("/api/v1/auth/register",json=data)
        assert r.status_code==201,r.text
        assert "password_hash" not in r.json()
        assert c.post("/api/v1/auth/register",json=data).status_code==409
        def login(name: str) -> dict:
            r=c.post("/api/v1/auth/token",data={"username":name,"password":password})
            assert r.status_code==200,r.text
            return r.json()
        def headers(t: dict) -> dict:
            return {"Authorization":"Bearer "+t["access_token"]}
        member=login(data["email"])
        admin=login(email)
        assert c.get("/api/v1/auth/me",headers=headers(member)).json()["role"]=="member"
        assert c.post("/api/v1/auth/refresh",json={"refresh_token":member["refresh_token"]}).status_code==200
        payload={"name":"Author "+suffix}
        assert c.post("/api/v1/authors",json=payload).status_code==401
        assert c.post("/api/v1/authors",json=payload,headers=headers(member)).status_code==403
        a=c.post("/api/v1/authors",json=payload,headers=headers(admin))
        assert a.status_code==201,a.text
        b=c.post("/api/v1/books",json={"title":"Auth book","author_id":a.json()["id"],"isbn":str(uuid4().int)[:13],"genre":"science","year":2020,"copies":1},headers=headers(admin))
        assert b.status_code==201,b.text
        loan=c.post("/api/v1/loans",json={"book_id":b.json()["id"],"days":7},headers=headers(member))
        assert loan.status_code==201,loan.text
        another={"email":f"other{suffix}@example.com","password":password}
        assert c.post("/api/v1/auth/register",json=another).status_code==201
        other=login(another["email"])
        path=f"/api/v1/loans/{loan.json()['id']}"
        assert c.get(path,headers=headers(other)).status_code==404
        assert c.get(path,headers=headers(admin)).status_code==200
        assert c.patch(path+"/return",headers=headers(member)).status_code==200

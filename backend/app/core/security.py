from app.database import settings
from datetime import datetime, timedelta, timezone
from typing import Literal
import jwt
from passlib.context import CryptContext
from fastapi import HTTPException

passwords=CryptContext(schemes=["bcrypt"],deprecated="auto")
TokenType=Literal["access","refresh"]


def secret() -> str:
    value=settings().secret_key
    if len(value)<32:
        raise RuntimeError("SECRET_KEY must contain at least 32 characters")
    return value


def hash_password(password: str) -> str:
    return passwords.hash(password)


def verify_password(password: str, digest: str) -> bool:
    try:
        return passwords.verify(password,digest)
    except (ValueError,TypeError):
        return False


def make_token(user_id: int,role: str,kind: TokenType) -> str:
    now=datetime.now(timezone.utc)
    expiry=now+(timedelta(minutes=20) if kind=="access" else timedelta(days=7))
    return jwt.encode({"sub":str(user_id),"role":role,"iat":now,"exp":expiry,"type":kind},secret(),algorithm="HS256")


def token_subject(token: str,kind: TokenType) -> int:
    try:
        claims=jwt.decode(token,secret(),algorithms=["HS256"],options={"require":["sub","role","iat","exp","type"]})
        if claims["type"]!=kind:
            raise ValueError("Wrong token type")
        return int(claims["sub"])
    except (jwt.InvalidTokenError,ValueError,TypeError) as exc:
        raise HTTPException(401,"Invalid or expired credentials",headers={"WWW-Authenticate":"Bearer"}) from exc

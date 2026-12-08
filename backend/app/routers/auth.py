from typing import Annotated
from fastapi import APIRouter,Depends,HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from app.core.auth import CurrentUser,DB
from app.core.security import hash_password,verify_password,make_token,token_subject
from app.models import User
from app.schemas_auth import Register,Refresh,Tokens,UserRead

router=APIRouter(prefix="/auth",tags=["auth"])


def tokens(user: User) -> Tokens:
    return Tokens(access_token=make_token(user.id,user.role,"access"),refresh_token=make_token(user.id,user.role,"refresh"))


@router.post("/register",status_code=201,response_model=UserRead)
def register(data: Register,db: DB) -> UserRead:
    user=User(email=data.email.lower(),password_hash=hash_password(data.password),role="member",active=True)
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409,"Email already exists") from exc
    return UserRead.model_validate(user,from_attributes=True)


@router.post("/token",status_code=200,response_model=Tokens)
def login(form: Annotated[OAuth2PasswordRequestForm,Depends()],db: DB) -> Tokens:
    user=db.scalar(select(User).where(User.email==form.username.lower()))
    if user is None or not user.active or not verify_password(form.password,user.password_hash):
        raise HTTPException(401,"Invalid credentials",headers={"WWW-Authenticate":"Bearer"})
    return tokens(user)


@router.post("/refresh",status_code=200,response_model=Tokens)
def refresh(data: Refresh,db: DB) -> Tokens:
    user=db.get(User,token_subject(data.refresh_token,"refresh"))
    if user is None or not user.active:
        raise HTTPException(401,"Invalid or expired credentials")
    return tokens(user)


@router.get("/me",status_code=200,response_model=UserRead)
def me(user: CurrentUser) -> UserRead:
    return UserRead.model_validate(user,from_attributes=True)

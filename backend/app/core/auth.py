from typing import Annotated
from fastapi import Depends,HTTPException,Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User,Loan
from app.core.security import token_subject

oauth=OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token",auto_error=False)
DB=Annotated[Session,Depends(get_db)]


def get_current_user(token: Annotated[str|None,Depends(oauth)],db: DB) -> User:
    if not token:
        raise HTTPException(401,"Authentication required",headers={"WWW-Authenticate":"Bearer"})
    user=db.get(User,token_subject(token,"access"))
    if user is None or not user.active:
        raise HTTPException(401,"Invalid or expired credentials",headers={"WWW-Authenticate":"Bearer"})
    return user


CurrentUser=Annotated[User,Depends(get_current_user)]


def require_role(user: User,role: str) -> None:
    if user.role!=role:
        raise HTTPException(403,"Insufficient permissions")


def catalog_guard(request: Request,token: Annotated[str|None,Depends(oauth)]) -> None:
    if request.method in {"GET","HEAD","OPTIONS"}:
        return
    if not token:
        raise HTTPException(401,"Authentication required",headers={"WWW-Authenticate":"Bearer"})
    with get_db_session() as db:
        require_role(get_current_user(token,db),"librarian")


def get_db_session() -> Session:
    from app.database import session_factory
    return session_factory()()


def owned_loan(loan: Loan|None,user: User) -> Loan:
    if loan is None or (user.role!="librarian" and loan.user_id!=user.id):
        raise HTTPException(404,"Loan not found")
    return loan

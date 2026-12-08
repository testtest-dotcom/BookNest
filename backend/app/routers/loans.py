from typing import Annotated
from fastapi import APIRouter,Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import LoanCreate, LoanRead
from app.services.loans import issue_book

router=APIRouter(prefix="/loans",tags=["loans"])


@router.post("",status_code=201,response_model=LoanRead,responses={409:{"description":"No available copies"}})
def create_loan(data: LoanCreate,db: Annotated[Session,Depends(get_db)]) -> LoanRead:
    return LoanRead.model_validate(issue_book(db,data.book_id,data.user_id,data.days),from_attributes=True)

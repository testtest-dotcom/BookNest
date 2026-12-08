from datetime import date
from fastapi import APIRouter,HTTPException
from sqlalchemy import select
from app.core.auth import CurrentUser,DB,owned_loan
from app.models import Loan
from app.schemas import LoanRead
from app.schemas_auth import LoanInput
from app.services.loans import issue_book

router=APIRouter(prefix="/loans",tags=["loans"])


@router.get("",response_model=list[LoanRead],status_code=200)
def list_loans(user: CurrentUser,db: DB) -> list[LoanRead]:
    stmt=select(Loan)
    if user.role!="librarian":
        stmt=stmt.where(Loan.user_id==user.id)
    return [LoanRead.model_validate(row,from_attributes=True) for row in db.scalars(stmt.order_by(Loan.id))]


@router.post("",response_model=LoanRead,status_code=201)
def create_loan(data: LoanInput,user: CurrentUser,db: DB) -> LoanRead:
    return LoanRead.model_validate(issue_book(db,data.book_id,user.id,data.days),from_attributes=True)


@router.get("/{id}",response_model=LoanRead,status_code=200)
def get_loan(id: int,user: CurrentUser,db: DB) -> LoanRead:
    return LoanRead.model_validate(owned_loan(db.get(Loan,id),user),from_attributes=True)


@router.patch("/{id}/return",response_model=LoanRead,status_code=200)
def return_loan(id: int,user: CurrentUser,db: DB) -> LoanRead:
    loan=owned_loan(db.scalar(select(Loan).where(Loan.id==id).with_for_update()),user)
    if loan.returned_at is not None:
        raise HTTPException(409,"Already returned")
    loan.returned_at=date.today()
    db.commit()
    return LoanRead.model_validate(loan,from_attributes=True)

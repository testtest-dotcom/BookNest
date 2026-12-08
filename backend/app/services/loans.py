from datetime import date,timedelta
from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models import Loan, User
from app.repositories.postgres import PostgresStore


def issue_book(db: Session, book_id: int, user_id: int, days: int) -> Loan:
    store=PostgresStore(db)
    book=store.book_model(book_id,lock=True)
    if db.get(User,user_id) is None:
        raise HTTPException(404,"User not found")
    if book.copies<=store.active_count(book_id):
        raise HTTPException(409,"No available copies")
    loan=Loan(book_id=book_id,user_id=user_id,issued_at=date.today(),due_at=date.today()+timedelta(days=days))
    db.add(loan)
    store.commit()
    return loan

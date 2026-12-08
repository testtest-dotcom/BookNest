import os
from sqlalchemy import select
from app.database import session_factory
from app.models import Author,User
from app.core.security import hash_password
from app.repositories.postgres import PostgresStore
from app.schemas import BookCreate


def seed() -> None:
    with session_factory()() as db:
        store=PostgresStore(db)
        for name,title,isbn,genre,year in [
            ("Александр Пушкин","Евгений Онегин","9780000000001","fiction",1833),
            ("Рэй Брэдбери","451 градус по Фаренгейту","9780000000002","fantasy",1953),
            ("Айзек Азимов","Основание","9780000000003","science",1951),
        ]:
            author=db.scalar(select(Author).where(Author.name==name))
            if author is None:
                author=Author(name=name)
                db.add(author)
                db.commit()
            if not store.list_books(title,None,False,"title",1,1)[1]:
                store.create_book(BookCreate(title=title,author_id=author.id,isbn=isbn,genre=genre,year=year,copies=2))
        for role in ("member","librarian"):
            email=os.getenv("DEMO_"+role.upper()+"_EMAIL")
            password=os.getenv("DEMO_"+role.upper()+"_PASSWORD")
            if email and password and db.scalar(select(User).where(User.email==email.lower())) is None:
                db.add(User(email=email.lower(),password_hash=hash_password(password),role=role,active=True))
        db.commit()


if __name__=="__main__":
    seed()

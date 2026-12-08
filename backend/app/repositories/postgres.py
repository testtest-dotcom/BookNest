from fastapi import HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload
from app.models import Author, Book, GenreModel, Loan
from app.schemas import AuthorCreate, AuthorRead, BookCreate, BookRead, BookUpdate, Genre, Sort


class PostgresStore:
    def __init__(self, db: Session) -> None:
        self.db = db

    def commit(self) -> None:
        try:
            self.db.commit()
        except IntegrityError as exc:
            self.db.rollback()
            raise HTTPException(409,"Data integrity conflict") from exc

    def author_model(self,id: int) -> Author:
        a=self.db.get(Author,id)
        if a is None:
            raise HTTPException(404,"Author not found")
        return a

    def author(self,id: int) -> AuthorRead:
        a=self.author_model(id)
        return AuthorRead(id=a.id,name=a.name)

    def list_authors(self,q: str,page: int,size: int) -> tuple[list[AuthorRead],int]:
        stmt=select(Author).where(Author.name.ilike("%"+q+"%"))
        total=self.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
        items=self.db.scalars(stmt.order_by(Author.name,Author.id).offset((page-1)*size).limit(size)).all()
        return [AuthorRead(id=a.id,name=a.name) for a in items],total

    def create_author(self,data: AuthorCreate) -> AuthorRead:
        a=Author(name=data.name)
        self.db.add(a)
        self.commit()
        return AuthorRead(id=a.id,name=a.name)

    def update_author(self,id: int,data: AuthorCreate) -> AuthorRead:
        a=self.author_model(id)
        a.name=data.name
        self.commit()
        return AuthorRead(id=a.id,name=a.name)

    def delete_author(self,id: int) -> None:
        self.db.delete(self.author_model(id))
        self.commit()

    def active_count(self,id: int) -> int:
        return self.db.scalar(select(func.count(Loan.id)).where(Loan.book_id==id,Loan.returned_at.is_(None))) or 0

    def read_book(self,b: Book,active: int) -> BookRead:
        return BookRead(id=b.id,title=b.title,author_id=b.author_id,author=b.author.name,isbn=b.isbn,genre=b.genres[0].name if b.genres else "fiction",year=b.year,copies=b.copies,rating=float(b.rating),description=b.description,available=b.copies>active)

    def book_model(self,id: int,lock: bool=False) -> Book:
        stmt=select(Book).where(Book.id==id).options(selectinload(Book.author),selectinload(Book.genres))
        if lock:
            stmt=stmt.with_for_update()
        b=self.db.scalar(stmt)
        if b is None:
            raise HTTPException(404,"Book not found")
        return b

    def book(self,id: int) -> BookRead:
        return self.read_book(self.book_model(id),self.active_count(id))

    def list_books(self,q: str,genre: Genre | None,available: bool,sort: Sort,page: int,size: int,author_id: int | None=None) -> tuple[list[BookRead],int]:
        active=select(Loan.book_id,func.count(Loan.id).label("n")).where(Loan.returned_at.is_(None)).group_by(Loan.book_id).subquery()
        n=func.coalesce(active.c.n,0)
        stmt=select(Book,n.label("active")).join(Author).outerjoin(active,active.c.book_id==Book.id)
        if q:
            stmt=stmt.where(or_(Book.title.ilike("%"+q+"%"),Author.name.ilike("%"+q+"%")))
        if genre:
            stmt=stmt.where(Book.genres.any(GenreModel.name==genre))
        if available:
            stmt=stmt.where(Book.copies>n)
        if author_id is not None:
            stmt=stmt.where(Book.author_id==author_id)
        total=self.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
        order=Book.title if sort=="title" else Book.year.desc() if sort=="new" else Book.rating.desc()
        rows=self.db.execute(stmt.options(selectinload(Book.author),selectinload(Book.genres)).order_by(order,Book.id).offset((page-1)*size).limit(size)).all()
        return [self.read_book(b,a) for b,a in rows],total

    def genre(self,name: str) -> GenreModel:
        g=self.db.scalar(select(GenreModel).where(GenreModel.name==name))
        if g is None:
            raise HTTPException(422,"Unknown genre")
        return g

    def create_book(self,data: BookCreate) -> BookRead:
        self.author_model(data.author_id)
        b=Book(**data.model_dump(exclude={"genre"}),genres=[self.genre(data.genre)])
        self.db.add(b)
        self.commit()
        return self.book(b.id)

    def update_book(self,id: int,data: BookUpdate) -> BookRead:
        b=self.book_model(id,lock=True)
        fields=data.model_dump(exclude_unset=True,exclude_none=True)
        if "author_id" in fields:
            self.author_model(fields["author_id"])
        if "copies" in fields and fields["copies"]<self.active_count(id):
            raise HTTPException(409,"Copies below active loans")
        if "genre" in fields:
            b.genres=[self.genre(fields.pop("genre"))]
        for key,value in fields.items():
            setattr(b,key,value)
        self.commit()
        return self.book(id)

    def delete_book(self,id: int) -> None:
        self.db.delete(self.book_model(id))
        self.commit()

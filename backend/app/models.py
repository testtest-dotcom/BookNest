from datetime import date
from sqlalchemy import CheckConstraint, ForeignKey, Identity, Integer, Numeric, String, Text, Date, Table, Column, Index, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Author(Base):
    __tablename__ = "authors"
    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(String(150), CheckConstraint("length(trim(name)) >= 2"))


book_genres = Table(
    "book_genres", Base.metadata,
    Column("book_id", Integer, ForeignKey("books.id", ondelete="CASCADE"), primary_key=True),
    Column("genre_id", Integer, ForeignKey("genres.id", ondelete="RESTRICT"), primary_key=True),
)


class GenreModel(Base):
    __tablename__ = "genres"
    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(String(50), CheckConstraint("name IN ('fiction','fantasy','science','history','mystery')"), unique=True)


class Book(Base):
    __tablename__ = "books"
    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("authors.id", ondelete="RESTRICT"))
    title: Mapped[str] = mapped_column(String(250), CheckConstraint("length(trim(title)) >= 2"))
    isbn: Mapped[str] = mapped_column(String(13), CheckConstraint("isbn ~ '^[0-9]{13}$'"), unique=True)
    year: Mapped[int] = mapped_column(CheckConstraint("year BETWEEN 1 AND 2100"))
    copies: Mapped[int] = mapped_column(CheckConstraint("copies BETWEEN 0 AND 1000"), server_default="1")
    rating: Mapped[float] = mapped_column(Numeric(3,2), CheckConstraint("rating BETWEEN 0 AND 5"), server_default="0")
    description: Mapped[str] = mapped_column(Text, server_default="")
    author: Mapped[Author] = relationship(lazy="selectin")
    genres: Mapped[list[GenreModel]] = relationship(secondary=book_genres, lazy="selectin")
    __table_args__ = (Index("ix_books_author","author_id"),)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    email: Mapped[str] = mapped_column(String(254), CheckConstraint("position('@' in email)>1"), unique=True)
    password_hash: Mapped[str] = mapped_column(Text)
    active: Mapped[bool] = mapped_column(server_default=text("true"))
    role: Mapped[str] = mapped_column(String(20), CheckConstraint("role IN ('member','librarian')"), server_default="member")


class Profile(Base):
    __tablename__ = "profiles"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id",ondelete="CASCADE"), primary_key=True)
    full_name: Mapped[str] = mapped_column(String(150), CheckConstraint("length(trim(full_name)) >= 2"))


class Loan(Base):
    __tablename__ = "loans"
    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    book_id: Mapped[int] = mapped_column(ForeignKey("books.id",ondelete="RESTRICT"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id",ondelete="RESTRICT"))
    issued_at: Mapped[date] = mapped_column(Date,server_default=text("CURRENT_DATE"))
    due_at: Mapped[date] = mapped_column(Date,CheckConstraint("due_at >= issued_at"))
    returned_at: Mapped[date | None] = mapped_column(Date,CheckConstraint("returned_at >= issued_at"))
    __table_args__=(Index("ix_loans_active_due","due_at",postgresql_where=text("returned_at IS NULL")),)

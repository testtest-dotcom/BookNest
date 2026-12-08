from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, field_validator

Genre = Literal["fiction", "fantasy", "science", "history", "mystery"]
Sort = Literal["title", "new", "rating"]


class AuthorCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Name is too short")
        return value


class AuthorUpdate(AuthorCreate):
    pass


class AuthorRead(AuthorCreate):
    id: int


class BookCreate(BaseModel):
    title: str = Field(min_length=2, max_length=250)
    author_id: int = Field(gt=0)
    isbn: str = Field(pattern=r"^\d{13}$")
    genre: Genre
    year: int = Field(ge=1, le=2100)
    copies: int = Field(ge=0, le=1000, default=1)
    rating: float = Field(ge=0, le=5, default=0)
    description: str = Field(default="", max_length=3000)

    @field_validator("title")
    @classmethod
    def clean_title(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Title is too short")
        return value


class BookUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=250)
    author_id: int | None = Field(default=None, gt=0)
    isbn: str | None = Field(default=None, pattern=r"^\d{13}$")
    genre: Genre | None = None
    year: int | None = Field(default=None, ge=1, le=2100)
    copies: int | None = Field(default=None, ge=0, le=1000)
    rating: float | None = Field(default=None, ge=0, le=5)
    description: str | None = Field(default=None, max_length=3000)


class BookRead(BookCreate):
    id: int
    author: str
    available: bool


class BookPage(BaseModel):
    items: list[BookRead]
    total: int
    page: int
    size: int


class AuthorPage(BaseModel):
    items: list[AuthorRead]
    total: int
    page: int
    size: int


class Health(BaseModel):
    status: str


class LoanCreate(BaseModel):
    book_id: int = Field(gt=0)
    user_id: int = Field(gt=0)
    days: int = Field(ge=1,le=30,default=14)


class LoanRead(BaseModel):
    id: int
    book_id: int
    user_id: int
    issued_at: date
    due_at: date
    returned_at: date | None

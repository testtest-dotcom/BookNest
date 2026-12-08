from typing import Literal
from pydantic import BaseModel,EmailStr,Field,field_validator


class Register(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8,max_length=72)

    @field_validator("password")
    @classmethod
    def password_rules(cls,value: str) -> str:
        if len(value.encode())>72 or not any(c.isalpha() for c in value) or not any(c.isdigit() for c in value):
            raise ValueError("Use letters and digits; maximum 72 bytes")
        return value


class UserRead(BaseModel):
    id: int
    email: str
    role: Literal["member","librarian"]


class Tokens(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str="bearer"


class Refresh(BaseModel):
    refresh_token: str


class LoanInput(BaseModel):
    book_id: int=Field(gt=0)
    days: int=Field(ge=1,le=30,default=14)

from dataclasses import dataclass
from typing import Annotated
from fastapi import Depends, Query, Request
from app.repositories.memory import Store


@dataclass
class Pagination:
    page: int
    size: int


def pagination(page: Annotated[int, Query(ge=1)] = 1, size: Annotated[int, Query(ge=1, le=100)] = 20) -> Pagination:
    return Pagination(page, size)


def get_store(request: Request) -> Store:
    return request.app.state.store


StoreDep = Annotated[Store, Depends(get_store)]
PageDep = Annotated[Pagination, Depends(pagination)]

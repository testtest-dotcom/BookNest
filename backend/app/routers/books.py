from fastapi import APIRouter, Response
from app.core.deps import PageDep, StoreDep
from app.schemas import BookCreate, BookPage, BookRead, BookUpdate, Genre, Sort

router = APIRouter(prefix="/books", tags=["books"])
errors = {404: {"description": "Resource not found"}, 409: {"description": "ISBN conflict"}, 422: {"description": "Validation error"}}


@router.get("", response_model=BookPage, status_code=200)
def list_books(store: StoreDep, p: PageDep, q: str = "", genre: Genre | None = None, available_only: bool = False, sort: Sort = "title") -> BookPage:
    """Search, filter, sort and paginate the catalog."""
    items, total = store.list_books(q, genre, available_only, sort, p.page, p.size)
    return BookPage(items=items, total=total, page=p.page, size=p.size)


@router.get("/{id}", response_model=BookRead, status_code=200, responses=errors)
def get_book(id: int, store: StoreDep) -> BookRead:
    """Read one book."""
    return store.book(id)


@router.post("", response_model=BookRead, status_code=201, responses=errors)
def create_book(data: BookCreate, store: StoreDep) -> BookRead:
    """Create a book with a unique ISBN."""
    return store.create_book(data)


@router.patch("/{id}", response_model=BookRead, status_code=200, responses=errors)
def update_book(id: int, data: BookUpdate, store: StoreDep) -> BookRead:
    """Change supplied fields only."""
    return store.update_book(id, data)


@router.delete("/{id}", status_code=204, response_class=Response, response_model=None, responses=errors)
def delete_book(id: int, store: StoreDep) -> Response:
    """Delete one book."""
    store.delete_book(id)
    return Response(status_code=204)

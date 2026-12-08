from fastapi import APIRouter, Response
from app.core.deps import PageDep, StoreDep
from app.schemas import AuthorCreate, AuthorPage, AuthorRead, AuthorUpdate, BookPage

router = APIRouter(prefix="/authors", tags=["authors"])
errors = {404: {"description": "Author not found"}, 409: {"description": "Author has books"}}


@router.get("", response_model=AuthorPage, status_code=200)
def list_authors(store: StoreDep, p: PageDep, q: str = "") -> AuthorPage:
    """List authors."""
    items,total = store.list_authors(q,p.page,p.size)
    return AuthorPage(items=items,total=total,page=p.page,size=p.size)


@router.get("/{id}", response_model=AuthorRead, status_code=200, responses=errors)
def get_author(id: int, store: StoreDep) -> AuthorRead:
    """Read an author."""
    return store.author(id)


@router.post("", response_model=AuthorRead, status_code=201)
def create_author(data: AuthorCreate, store: StoreDep) -> AuthorRead:
    """Create an author."""
    return store.create_author(data)


@router.patch("/{id}", response_model=AuthorRead, status_code=200, responses=errors)
def update_author(id: int, data: AuthorUpdate, store: StoreDep) -> AuthorRead:
    """Update author name."""
    return store.update_author(id,data)


@router.delete("/{id}", status_code=204, response_model=None, response_class=Response, responses=errors)
def delete_author(id: int, store: StoreDep) -> Response:
    """Delete an author without books."""
    store.delete_author(id)
    return Response(status_code=204)


@router.get("/{id}/books", response_model=BookPage, status_code=200, responses=errors)
def author_books(id: int, store: StoreDep, p: PageDep) -> BookPage:
    """List books of an existing author."""
    store.author(id)
    items,total = store.list_books("",None,False,"title",p.page,p.size,id)
    return BookPage(items=items,total=total,page=p.page,size=p.size)

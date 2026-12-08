from fastapi import HTTPException
from app.schemas import AuthorCreate, AuthorRead, BookCreate, BookRead, BookUpdate, Genre, Sort


class Store:
    def __init__(self) -> None:
        self.authors: dict[int, AuthorRead] = {
            1: AuthorRead(id=1, name="Александр Пушкин"),
            2: AuthorRead(id=2, name="Рэй Брэдбери"),
        }
        self.books: dict[int, BookCreate] = {
            1: BookCreate(title="Евгений Онегин", author_id=1, isbn="9780000000001", genre="fiction", year=1833),
            2: BookCreate(title="451 градус по Фаренгейту", author_id=2, isbn="9780000000002", genre="fantasy", year=1953),
        }
        self.next_book = 3
        self.next_author = 3

    def author(self, id: int) -> AuthorRead:
        if id not in self.authors:
            raise HTTPException(404, "Author not found")
        return self.authors[id]

    def list_authors(self, q: str, page: int, size: int) -> tuple[list[AuthorRead], int]:
        items = sorted((a for a in self.authors.values() if q.casefold() in a.name.casefold()), key=lambda a: (a.name, a.id))
        return items[(page-1)*size:page*size], len(items)

    def create_author(self, data: AuthorCreate) -> AuthorRead:
        item = AuthorRead(id=self.next_author, **data.model_dump())
        self.authors[item.id] = item
        self.next_author += 1
        return item

    def update_author(self, id: int, data: AuthorCreate) -> AuthorRead:
        self.author(id)
        self.authors[id] = AuthorRead(id=id, **data.model_dump())
        return self.authors[id]

    def delete_author(self, id: int) -> None:
        self.author(id)
        if any(b.author_id == id for b in self.books.values()):
            raise HTTPException(409, "Author has books")
        del self.authors[id]

    def book(self, id: int) -> BookRead:
        if id not in self.books:
            raise HTTPException(404, "Book not found")
        b = self.books[id]
        return BookRead(id=id, author=self.author(b.author_id).name, available=b.copies > 0, **b.model_dump())

    def list_books(self, q: str, genre: Genre | None, available: bool, sort: Sort, page: int, size: int, author_id: int | None = None) -> tuple[list[BookRead], int]:
        items = [self.book(i) for i in self.books]
        items = [b for b in items if q.casefold() in (b.title+" "+b.author).casefold() and (not genre or b.genre == genre) and (not available or b.available) and (author_id is None or b.author_id == author_id)]
        items.sort(key=lambda b: (b.title.casefold(), b.id) if sort == "title" else (-b.year if sort == "new" else -b.rating, b.id))
        return items[(page-1)*size:page*size], len(items)

    def check_book(self, data: BookCreate, id: int | None = None) -> None:
        self.author(data.author_id)
        if any(b.isbn == data.isbn and i != id for i,b in self.books.items()):
            raise HTTPException(409, "ISBN already exists")

    def create_book(self, data: BookCreate) -> BookRead:
        self.check_book(data)
        id = self.next_book
        self.next_book += 1
        self.books[id] = data
        return self.book(id)

    def update_book(self, id: int, data: BookUpdate) -> BookRead:
        self.book(id)
        merged = BookCreate.model_validate(self.books[id].model_dump() | data.model_dump(exclude_unset=True, exclude_none=True))
        self.check_book(merged, id)
        self.books[id] = merged
        return self.book(id)

    def delete_book(self, id: int) -> None:
        self.book(id)
        del self.books[id]

# API BookNest v1

GET /health; GET/POST /api/v1/books; GET/PATCH/DELETE /api/v1/books/{id}; аналогичные операции для authors; GET /api/v1/authors/{id}/books. Список: items,total,page,size. q,genre,available_only,sort,page,size для книг; q,page,size для авторов. 201 — создание, 204 — удаление без тела, 404 — отсутствует, 409 — дубликат ISBN или автор с книгами, 422 — Pydantic. Схемы Create/Update/Read отделены. Swagger генерируется FastAPI.

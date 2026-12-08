import logging
from uuid import uuid4
from app.core.errors import install_errors
from time import perf_counter
from collections.abc import Awaitable, Callable
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from app.config import API_PREFIX, CORS_ORIGINS
from app.repositories.memory import Store
from app.routers import authors, books
from app.schemas import Health
from app.database import settings, get_db
from app.core.deps import get_store
from app.repositories.postgres import PostgresStore
from app.routers import loans, auth, secure_loans
from app.core.auth import catalog_guard
from typing import Annotated
from fastapi import Depends
from sqlalchemy.orm import Session


def create_app(use_database: bool = False, secure: bool = False) -> FastAPI:
    app = FastAPI(title="BookNest API", version="1.0.0", description="REST API каталога книг")
    install_errors(app)
    app.state.store = Store()
    if use_database:
        def db_store(db: Annotated[Session, Depends(get_db)]) -> PostgresStore:
            return PostgresStore(db)
        app.dependency_overrides[get_store] = db_store
        app.include_router(secure_loans.router if secure else loans.router,prefix=API_PREFIX)
        if secure:
            app.include_router(auth.router,prefix=API_PREFIX)
    app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=["GET","POST","PATCH","DELETE"], allow_headers=["Content-Type","Authorization"])

    @app.middleware("http")
    async def log_request(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
        start = perf_counter()
        request.state.request_id = str(uuid4())
        response = await call_next(request)
        response.headers["X-Request-ID"] = request.state.request_id
        logging.getLogger("uvicorn").info("%s %s %s %s %.2f ms", request.state.request_id, request.method, request.url.path, response.status_code, (perf_counter()-start)*1000)
        return response

    @app.get("/health", response_model=Health, status_code=200)
    def health() -> Health:
        return Health(status="ok")

    guards = [Depends(catalog_guard)] if secure else []
    app.include_router(books.router, prefix=API_PREFIX, dependencies=guards)
    app.include_router(authors.router, prefix=API_PREFIX, dependencies=guards)
    return app


app = create_app(bool(settings().database_url), secure=True)

# ЛР 8B — SQLAlchemy и Alembic
Миграции 0001 (схема и справочник жанров) и 0002 (индексы). Перед запуском задать DATABASE_URL для отдельной PostgreSQL. Из backend: pip install -r requirements.txt; alembic upgrade head; alembic downgrade -1; alembic upgrade head; uvicorn app.main:app. При DATABASE_URL API выбирает PostgresStore; без него сохранён режим ЛР 7.
Список книг выполняет COUNT и запрос страницы с агрегатом активных выдач, selectinload для авторов и жанров. Выдача блокирует запись книги SELECT FOR UPDATE и проверяет остаток в транзакции.
CI отдельно поднимает тестовую PostgreSQL и проверяет миграции и конфликт выдачи. До выполнения CI результаты не заявляются. SQL-логи N+1 и ручные снимки пока отсутствуют.

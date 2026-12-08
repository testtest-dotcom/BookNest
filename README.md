# BookNest
Учебный каталог книг: React, TypeScript, Vite, FastAPI, PostgreSQL, SQLAlchemy, Alembic, JWT. Исходные HTML/CSS/JS ЛР 1–4 сохранены в корне. Новый интерфейс в booknest-web, API в backend, схема в db.
## Локальный запуск
1. Создайте пустую PostgreSQL и укажите DATABASE_URL в backend/.env на основе .env.example; задайте случайный SECRET_KEY (32+ символов).
2. В backend: создайте venv, pip install -r requirements.txt, alembic upgrade head, python -m app.seed_demo, uvicorn app.main:app --reload. Для учебных аккаунтов перед seed задайте DEMO_MEMBER_EMAIL/PASSWORD и DEMO_LIBRARIAN_EMAIL/PASSWORD в окружении. Секреты не коммитить.
3. В booknest-web: npm install, скопируйте .env.example в .env при необходимости, npm run dev. Vite проксирует API.
4. Тесты: npm run lint, npm run build, npm test; в backend: ruff check ., python -m pytest -q. Для PostgreSQL-тестов используйте отдельную пустую тестовую БД и миграции; не рабочую базу.
Схема: db/README.md. API: /docs на сервере FastAPI. Без DATABASE_URL остаётся учебный каталог в памяти, полный сценарий требует PostgreSQL.

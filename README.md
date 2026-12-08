# BookNest
Учебный каталог книг: React, TypeScript, Vite, FastAPI, PostgreSQL, SQLAlchemy, Alembic, JWT. Исходные HTML/CSS/JS ЛР 1–4 сохранены в корне. Новый интерфейс в booknest-web, API в backend, схема в db.
## Локальный запуск
1. Создайте пустую PostgreSQL и укажите DATABASE_URL в backend/.env на основе .env.example; задайте случайный SECRET_KEY (32+ символов).
2. В backend: создайте venv, pip install -r requirements.txt, alembic upgrade head, python -m app.seed_demo, uvicorn app.main:app --reload. Для учебных аккаунтов перед seed задайте DEMO_MEMBER_EMAIL/PASSWORD и DEMO_LIBRARIAN_EMAIL/PASSWORD в окружении. Секреты не коммитить.
3. В booknest-web: npm install, скопируйте .env.example в .env при необходимости, npm run dev. Vite проксирует API.
4. Тесты: npm run lint, npm run build, npm test; в backend: ruff check ., python -m pytest -q. Для PostgreSQL-тестов используйте отдельную пустую тестовую БД и миграции; не рабочую базу.
Схема: db/README.md. API: /docs на сервере FastAPI. Без DATABASE_URL остаётся учебный каталог в памяти, полный сценарий требует PostgreSQL.

## Запуск в Docker
Скопируйте .env.example в .env, замените секреты, выполните `docker compose up -d --build`. Откройте http://localhost:8080. POSTGRES_USER/POSTGRES_DB — имя пользователя и базы; POSTGRES_PASSWORD и DATABASE_URL — согласованные данные подключения; SECRET_KEY — отдельный случайный ключ JWT; CORS_ORIGINS — разрешённые origins; WEB_BIND/WEB_PORT — адрес и порт публикации; DEMO_* — необязательные учебные аккаунты. Не публикуйте .env. Остановка: docker compose down (без -v для сохранения данных).

## Облачное развёртывание
Инструкция: [docs/deployment.md](docs/deployment.md). Публичный адрес: https://booknest-web-h521.onrender.com. Render подтвердил статус live; внешняя проверка выполняется отдельным CI-заданием. Действующие учётные данные передаются проверяющему отдельно, не в открытом Git.

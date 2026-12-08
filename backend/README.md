# FastAPI (ЛР 7)

Из каталога backend: python -m venv .venv; активировать окружение; pip install -r requirements.txt; uvicorn app.main:app --reload. Swagger: http://localhost:8000/docs. Проверки: python -m pytest -q; ruff check . . Экспорт: python -c "import json; from app.main import app; print(json.dumps(app.openapi(), ensure_ascii=False, indent=2))" > openapi.json (в UTF-8).

В ЛР 7 используется память; данные сбрасываются при перезапуске. Тесты создают отдельный экземпляр приложения. Скриншот Swagger и ручная демонстрация пока не приложены.

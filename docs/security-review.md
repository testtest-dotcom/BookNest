# ЛР 9 — обзор безопасности

| № | Проверка | Реализация / ограничение |
|---|---|---|
|1|Хеширование|core/security.py: hash_password, bcrypt/passlib|
|2|Пароль|schemas_auth.py: password_rules, 8 символов и предел bcrypt|
|3|Секрет|core/security.py: secret, только окружение|
|4|JWT|make_token: HS256, exp/iat, sub/role/type|
|5|Разделение токенов|token_subject: проверка типа|
|6|Вход|routers/auth.py: одинаковый ответ 401|
|7|Роли|core/auth.py: require_role, catalog_guard|
|8|IDOR|owned_loan: 404 для чужой записи|
|9|CORS|config.py и main.py: список origins|
|10|SQL injection|PostgresStore: параметризованные выражения ORM|
|11|XSS|React: текстовые props, без dangerouslySetInnerHTML|
|12|CSRF|Bearer-заголовок, не cookie; XSS остаётся риском|
|13|Утечка пароля|UserRead не содержит password_hash|
|14|Токены в браузере|sessionStorage; доступны JS, не защищают от XSS|
|15|Отзыв/частота|refresh без denylist, rate limit отсутствует; ограничения учебной версии|

Ожидаемая матрица (гость / member / librarian): каталог 200/200/200, POST книги 401/403/201, PATCH книги 401/403/200, DELETE книги 401/403/204, выдача 401/201/201 при наличии, чужая выдача 401/404/200. Фактические результаты — CI test_auth.py; не все строки матрицы автоматически проверены. Реальный клиентский сценарий требует проверки; каталог пока Open Library (ЛР 10).

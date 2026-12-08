# PostgreSQL — ЛР 8A
```mermaid
erDiagram
 AUTHORS ||--o{ BOOKS : writes
 BOOKS ||--o{ BOOK_GENRES : has
 GENRES ||--o{ BOOK_GENRES : groups
 USERS ||--|| PROFILES : owns
 USERS ||--o{ LOANS : borrows
 BOOKS ||--o{ LOANS : issued
```
Семь таблиц, 3NF: автор отдельно, жанры через составной PK, профиль связан с пользователем по PK/FK. RESTRICT сохраняет историю выдач и предотвращает удаление автора с книгами; CASCADE для профиля и связки жанров.
Порядок: schema.sql → seed.sql → queries.sql → violations.sql → explain.sql → indexes.sql → explain.sql. Индекс по author_id поддерживает выборки по автору; частичный индекс по due_at ускоряет поиск активных просроченных выдач. На малой выборке PostgreSQL может выбрать последовательное сканирование. CI сохраняет фактический вывод, не гарантируется использование индекса.
Seed предназначен для чистой учебной БД; пароли отключены; ISBN синтетические.

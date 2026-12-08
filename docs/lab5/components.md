# Дерево компонентов
App — владелец фильтров, страницы, списка желаемого и статуса загрузки.
- Header
- FiltersPanel (управляемые поля)
- Catalog → BookList → BookCard → Cover, Badge, Button
- Pagination → Button
- Wishlist → EmptyState, Button
- Detail → Spinner, ErrorBox, Badge
- Footer

Данные поступают через props. Производные значения вычисляются при рендере. Список желаемого хранится в localStorage. Запрос отменяется при изменении фильтров. Схема подготовлена перед переносом кода.

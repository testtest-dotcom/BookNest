-- 1. Каталог с авторами и количеством выдач
SELECT b.id,b.title,a.name,count(l.id) loans FROM books b JOIN authors a ON a.id=b.author_id LEFT JOIN loans l ON l.book_id=b.id GROUP BY b.id,a.name ORDER BY b.id;
-- 2. Просроченные выдачи
SELECT l.id,b.title,u.email,l.due_at FROM loans l JOIN books b ON b.id=l.book_id JOIN users u ON u.id=l.user_id WHERE l.returned_at IS NULL AND l.due_at<CURRENT_DATE;
-- 3. Топ авторов
SELECT a.name,count(l.id) total FROM authors a JOIN books b ON b.author_id=a.id LEFT JOIN loans l ON l.book_id=b.id GROUP BY a.id ORDER BY total DESC LIMIT 5;
-- 4. Читатели без выдач
SELECT email FROM users u WHERE NOT EXISTS(SELECT 1 FROM loans l WHERE l.user_id=u.id);
-- 5. Статистика по жанрам
SELECT g.name,count(bg.book_id) FROM genres g LEFT JOIN book_genres bg ON bg.genre_id=g.id GROUP BY g.id ORDER BY g.name;
-- 6. Пагинация
SELECT id,title FROM books ORDER BY title,id LIMIT 10 OFFSET 10;
-- 7. Свободные экземпляры
SELECT b.id,b.title,b.copies-count(l.id) available FROM books b LEFT JOIN loans l ON l.book_id=b.id AND l.returned_at IS NULL GROUP BY b.id HAVING b.copies>count(l.id);
-- 8. Средний рейтинг
SELECT a.name,round(avg(b.rating),2) FROM authors a JOIN books b ON b.author_id=a.id GROUP BY a.id;
-- 9. Профили пользователей
SELECT u.email,p.full_name FROM users u JOIN profiles p ON p.user_id=u.id;
-- 10. Возвраты по месяцам
SELECT date_trunc('month',returned_at) AS return_month,count(*) FROM loans WHERE returned_at IS NOT NULL GROUP BY 1 ORDER BY 1;
-- 11. Популярные книги
SELECT b.title,count(l.id) total FROM books b JOIN loans l ON l.book_id=b.id GROUP BY b.id ORDER BY total DESC,b.id LIMIT 5;
-- 12. Книги без выдач
SELECT b.title FROM books b WHERE NOT EXISTS(SELECT 1 FROM loans l WHERE l.book_id=b.id) ORDER BY b.id;

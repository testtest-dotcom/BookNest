BEGIN;
INSERT INTO authors(name) VALUES ('Александр Пушкин'),('Рэй Брэдбери'),('Лев Толстой'),('Айзек Азимов'),('Агата Кристи');
INSERT INTO genres(name) VALUES ('fiction'),('fantasy'),('science'),('history'),('mystery');
INSERT INTO books(author_id,title,isbn,year,copies,rating)
SELECT 1+(n-1)%5, CASE n WHEN 1 THEN 'Евгений Онегин' WHEN 2 THEN '451 градус по Фаренгейту' WHEN 3 THEN 'Война и мир' ELSE 'Учебная книга '||n END,
 '97800000'||lpad(n::text,5,'0'), 1800+n*5, 3+(n%4), 3+(n%5)*0.4 FROM generate_series(1,30) n;
INSERT INTO book_genres SELECT id, 1+(id-1)%5 FROM books;
INSERT INTO users(email,password_hash,role)
SELECT 'demo'||n||'@example.invalid','!disabled-seed-account',CASE WHEN n=1 THEN 'librarian' ELSE 'member' END FROM generate_series(1,10) n;
INSERT INTO profiles SELECT id,'Учебный читатель '||id FROM users;
INSERT INTO loans(book_id,user_id,issued_at,due_at,returned_at)
SELECT 1+(n-1)%15,1+(n-1)%8,CURRENT_DATE-30,CURRENT_DATE-10+n,
 CASE WHEN n%3=0 THEN CURRENT_DATE-5 ELSE NULL END FROM generate_series(1,20) n;
COMMIT;

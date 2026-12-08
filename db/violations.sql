DO $$ BEGIN
 BEGIN INSERT INTO books(author_id,title,isbn,year) VALUES (1,'Test','9780000000001',2000); RAISE EXCEPTION 'Expected unique violation'; EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'ISBN: %',SQLERRM; END;
 BEGIN INSERT INTO books(author_id,title,isbn,year) VALUES (9999,'Test','9789999999999',2000); RAISE EXCEPTION 'Expected foreign key violation'; EXCEPTION WHEN foreign_key_violation THEN RAISE NOTICE 'FK: %',SQLERRM; END;
 BEGIN INSERT INTO books(author_id,title,isbn,year) VALUES (1,'Test','9789999999999',0); RAISE EXCEPTION 'Expected check violation'; EXCEPTION WHEN check_violation THEN RAISE NOTICE 'Year: %',SQLERRM; END;
END $$;

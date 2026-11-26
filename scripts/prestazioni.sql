-- Confronto di piani su una tabella temporanea.
-- Sparisce con la sessione: non tocca il catalogo.
--
--   Get-Content -Raw scripts/prestazioni.sql | docker compose exec -T db mysql -uaula -paula --table cadmo

SET SESSION cte_max_recursion_depth = 30000;

CREATE TEMPORARY TABLE libro_prova (
  id int NOT NULL PRIMARY KEY,
  titolo varchar(80) NOT NULL,
  anno int NOT NULL
);

INSERT INTO libro_prova (id, titolo, anno)
WITH RECURSIVE seq AS (
  SELECT 1 AS g
  UNION ALL
  SELECT g + 1 FROM seq WHERE g < 30000
)
SELECT g, CONCAT('Titolo ', g % 100), 1800 + (g % 200) FROM seq;

EXPLAIN ANALYZE
SELECT * FROM libro_prova WHERE anno = 1957;

CREATE INDEX ix_libro_prova_anno ON libro_prova (anno);

EXPLAIN ANALYZE
SELECT * FROM libro_prova WHERE anno = 1957;

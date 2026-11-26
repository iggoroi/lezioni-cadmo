---
id: g1-orm
giorno: 1
ordine: 2
titolo: Che cos'è un ORM
minuti: 25
obiettivi:
  - Dire che problema risolve un ORM e quale non risolve
  - Distinguere Active Record e Data Mapper
  - Sapere perché Cadmo usa i repository
---

Un ORM mette in corrispondenza tabelle e classi. Si scrive `libro.titolo` invece di ricordare, in ogni query, il nome della colonna e il tipo. In cambio si accetta un livello in mezzo: quello che parte verso MySQL non è sempre la frase SQL che avevate in testa.

TypeORM, in questa versione 0.3, fa tre lavori:

- descrive lo schema con i decoratori
- costruisce SQL a partire da oggetti (`find`, `save`, QueryBuilder)
- applica le migrazioni

Non decide le regole di prestito. Quelle stanno nei servizi. Non sostituisce un indice, un `EXPLAIN`, un vincolo. Se due copie dello stesso inventario devono essere impossibili, lo dice il database.

## Due stili

**Data Mapper.** L'entità è un dato. A salvarla è un repository, o un `EntityManager`. Il banco è scritto così: `ds.getRepository(Libro).find(...)`.

**Active Record.** L'entità sa salvarsi da sola, perché estende `BaseEntity`. È comodo in uno script breve e diventa opaco quando la stessa classe accumula query, transazioni e autorizzazioni.

:::snippet apps/server/src/esempi/active-record.ts active-record
:::

Quel file non è registrato nel DataSource. È lì per il confronto. Nel corso si usa il Data Mapper.

:::ricorda
L'ORM non è il posto della regola di business. È il posto del mapping e delle query. "Non si prestano due volte la stessa copia" è un vincolo e una transazione, non un decoratore magico.
:::

## Che cosa non faremo

Niente MongoDB, niente driver multipli. Un MySQL 8.4, guardato anche da Adminer, così lo SQL generato si può leggere. Il logging delle query si accende con `LOG_QUERY=1` nel compose: in aula resta spento, altrimenti la console copre gli errori veri.

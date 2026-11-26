---
id: g2-colonne
giorno: 2
ordine: 1
titolo: Decoratori di colonna
minuti: 50
obiettivi:
  - Usare le colonne di data, la versione e la colonna virtuale
  - Distinguere un valore assegnato dal trigger da una chiave primaria
  - Leggere le opzioni nullable, default, select, json, enum, transformer
---

Ieri la colonna era un testo o un intero. Oggi il decoratore porta anche un comportamento: chi scrive la data, chi nasconde la riga, chi rifiuta un aggiornamento vecchio.

La stessa classe di ieri, riletta per queste righe:

:::snippet apps/server/src/entities/libro.ts classe
:::

## Date

`@CreateDateColumn` e `@UpdateDateColumn` le valorizza TypeORM durante `save`, non un trigger. Se aggiornate la riga con un QueryBuilder e senza passare dall'entità, `aggiornato_il` non si muove. È uno dei punti del giorno 4.

`@DeleteDateColumn` non cancella. Mette un timestamp in `archiviato_il`. Le `find` aggiungono `IS NULL`. `withDeleted: true` le rivede. `softRemove` archivia, `recover` ripulisce la colonna. `remove` invece è una `DELETE` vera.

## Versione

`@VersionColumn` parte da 1 e cresce a ogni `save`. L'update porta in clausola la versione letta. Se nel frattempo qualcun altro ha salvato, la versione non coincide e TypeORM lancia un'eccezione di lock ottimistico. Non è un lock del database: è un controllo. Due persone che premono salva sulla stessa scheda non si sovrascrivono in silenzio.

## Virtuale

:::snippet apps/server/src/entities/libro.ts virtuale
:::

`numeroCopie` non è una colonna di `libro`. È una sottoquery attaccata alla select. Non si inserisce. Se la sottoquery è sbagliata, fallisce ogni lettura del libro, non solo la scheda: per questo la frase SQL va tenuta piccola.

`select: false` su `diario` fa il contrario: la colonna c'è, ma non entra nel `SELECT` abituale. La scheda la richiede con `addSelect`. Si usa per campi pesanti o interni.

## Generato, ma non chiave

Sul prestito il protocollo è un intero assegnato accanto alla chiave. MySQL ammette una sola colonna `AUTO_INCREMENT` per tabella, e TypeORM conta anche `@Generated("increment")` come tale: una seconda colonna così fa rifiutare l'entità all'avvio. Per questo `protocollo` non ha quel decoratore. Se non lo valorizzate, l'INSERT manda `DEFAULT` (0) e il trigger `ex_prestito_periodo` incrementa il contatore in `prestito_protocollo` e scrive il numero sulla riga.

:::snippet apps/server/src/entities/prestito.ts prestito
:::

I metodi `Before` e `After` su questa classe li apriamo il giorno 4. Oggi conta la colonna `protocollo`, riempita dal trigger. Lo stesso trigger vieta gli intervalli sovrapposti: lo aprite fra poco.

`@Generated("uuid")` invece lo produce TypeORM, in memoria, e lo manda nell'insert. Non chiede nulla al database.

## Opzioni che capitano spesso

`nullable: true` è `NULL` ammesso. Il default del decoratore, se non lo scrivete, non è sempre quello che pensate: sulle relazioni many-to-one il default è nullable. Sui libri, editore e categoria sono `nullable: false` di proposito.

`default` nel decoratore è il default dell'INSERT di TypeORM e, se la migrazione lo ripete, anche del database. I due possono divergere. Conta quello della migrazione quando la scrittura non passa da `save` (uno script SQL, un altro servizio).

`enum` sulla colonna `ruolo` è un `ENUM` di MySQL: i casi stanno nella definizione della colonna, non in un tipo a parte. Il valore in TypeScript è l'unione dei casi, il valore in tabella è la stringa. Cambiare un caso è una migrazione, non un refactor.

`json` per `scheda`: pagine e lingua, senza una tabella. Va bene per un dato che non filtrate spesso. Va male se domani volete un indice su `lingua` e un vincolo. Non è un cassetto infinito.

`transformer` entra e esce. La sigla dell'editore viene salvata maiuscola qualunque cosa digitiate:

:::snippet apps/server/src/entities/transformer.ts transformer
:::

`insert: false` e `update: false` escludono la colonna da quelle frasi. `select: false` solo dalla lettura. Sono tre interruttori diversi.

:::errore
Trattare `@DeleteDateColumn` come un campo orario qualsiasi e poi stupirsi che `find` "perde" i libri. Non li perde: li nasconde. In Adminer si vedono ancora.
:::

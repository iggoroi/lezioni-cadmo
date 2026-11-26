---
id: g1-entita
giorno: 1
ordine: 4
titolo: Entità e colonne
minuti: 50
obiettivi:
  - Mappare una classe su una tabella con i decoratori di base
  - Distinguere il tipo TypeScript dal tipo della colonna
  - Usare una chiave generata e una chiave assegnata
---

Un'entità è una classe. Il decoratore dice a TypeORM che quella classe è una tabella e che alcune proprietà sono colonne. Senza `reflect-metadata` importato per primo, e senza `experimentalDecorators`, i decoratori non hanno dove scrivere i metadati.

La classe del catalogo è già completa, perché il banco la usa. Oggi se ne leggono le fondamenta. Date, versione e soft delete sono nella stessa porzione di file: li nominiamo e li apriamo per davvero domani.

:::snippet apps/server/src/entities/libro.ts classe
:::

## Chiavi

`@PrimaryGeneratedColumn()` su MySQL diventa una colonna `AUTO_INCREMENT`: l'insert non manda l'id, il database lo assegna, TypeORM lo rilegge. È il caso di libro, copia, cliente.

`@PrimaryColumn` è la chiave di cui il valore lo decidete voi. Non c'è nel catalogo, perché le chiavi composte del corso stanno sulle relazioni. L'esempio minimo è una sala identificata da un codice:

:::snippet apps/server/src/esempi/chiave.ts primary-column
:::

## Il type non è il tipo di TypeScript

`titolo` è `string` e la colonna è `varchar`. La lunghezza serve perché su quella colonna c'è un indice: MySQL non indicizza un `text` intero. `prezzo` in TypeScript è `string`, in MySQL è `decimal`: il driver restituisce la cifra come testo, per non perdere i decimali. `scheda` è un oggetto e la colonna è `json`. `anno` è un intero.

Se omettete `type`, TypeORM prova a dedurlo dal design type di TypeScript. Deduce male i casi interessanti (date, decimal, json, enum). Nel corso il tipo della colonna si scrive sempre.

## Repository, save, find, remove

Il repository è legato a un'entità:

```ts
const repo = ds.getRepository(Libro);
const creato = await repo.save(repo.create({ titolo, isbn, anno, prezzo, scheda, editore, categoria }));
const letto = await repo.findOneBy({ id: creato.id });
await repo.remove(letto);
```

`create` non scrive. Prepara l'oggetto. `save` fa insert o update a seconda della chiave. `remove` è una delete fisica: sul libro vero non la useremo, c'è il soft delete. `find` e `findOneBy` leggono.

L'`EntityManager` è lo stesso strumento senza essere legato a una classe: `manager.save(Libro, ...)`, `manager.findOne(Libro, ...)`. Dentro una transazione lavorerete quasi sempre col manager, non col repository preso dal DataSource di fuori: quello starebbe su un'altra connessione.

:::errore
Salvare un libro senza editore e senza categoria. Nel modello sono obbligatori (`nullable: false`) e la tabella ha la chiave esterna. L'errore arriva da MySQL, ed è giusto così.
:::

:::ricorda
Il decoratore descrive. La migrazione crea. Se aggiungete una proprietà e non una migrazione, il banco si rompe al primo insert, con una colonna sconosciuta.
:::

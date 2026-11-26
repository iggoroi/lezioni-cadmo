---
id: g4-query
giorno: 4
ordine: 1
titolo: QueryBuilder in lettura
minuti: 50
obiettivi:
  - Scrivere una select con join, ordine e filtro
  - Sapere quando find non basta
  - Leggere una view come se fosse un'entità
---

`find` copre il catalogo. Appena la condizione è "le copie che non hanno un prestito aperto", state descrivendo una query, non un filtro su colonne di una riga. Si può continuare con `find` e un `Not(In(...))` calcolato prima, facendo due viaggi. Oppure si scrive la frase.

La view `copie_disponibili` è già quella frase, e il QueryBuilder la legge come un'entità:

:::snippet apps/server/src/servizi/report.ts qb-catalogo
:::

`c` è l'alias. `c.titolo` è la proprietà, non la colonna `titolo` scritta a mano. TypeORM la traduce. Se aggiungete una funzione SQL, si esce dal nome di proprietà e si usa una stringa, e a quel punto l'errore di battitura non è più un errore di compilazione.

## Join

```ts
await ds.getRepository(Libro)
  .createQueryBuilder("libro")
  .leftJoinAndSelect("libro.categoria", "categoria")
  .where("libro.anno >= :dal", { dal: 1945 })
  .orderBy("libro.titolo", "ASC")
  .take(20)
  .getMany();
```

Il parametro `:dal` è un bind. Concatenare il testo dell'utente nella where è l'unico modo, qui, di fare un SQL injection. Non c'è motivo di farlo: i parametri ci sono.

`leftJoinAndSelect` riempie la relazione. `leftJoin` senza select serve per filtrare (`where categoria.nome = :n`) senza portarsi dietro le colonne. `innerJoin` esclude i libri senza categoria: nel nostro modello non dovrebbero esistere, il vincolo lo impedisce, e l'inner join è comunque la scelta quando l'assenza non vi interessa.

## Sottoquery e paginazione

Una sottoquery sta in `andWhere` con una callback, oppure è già nascosta nella view. Per paginare un elenco con join su collezioni, `take` e `skip` sul risultato unito tagliano righe di join, non libri. La paginazione sicura filtra prima gli id, poi carica. Con diciotto libri non si pone. Con il report del giorno 5, la tabella di riepilogo ha già aggregato e il problema non c'è.

## Lock nella select

`setLock("pessimistic_write")` aggiunge `FOR UPDATE`. Si usa dentro una transazione, sulla riga che state per modificare. Il lock va sulla tabella di cui volete la riga, non su un left join decorativo. Nel prestito si blocca la copia, con `findOne` e `lock`, non "il prestito e il cliente e il libro in una select sola".

:::errore
`getRawMany` quando vi servono le entità. Tornano nomi di colonna piatti, i listener di caricamento non girano come vi aspettate, e il codice dopo tratta quell'oggetto come un `Libro`. Se volete entità, `getMany`. Se volete numeri per un report, `getRawMany` va benissimo, e il tipo lo dichiarate voi.
:::

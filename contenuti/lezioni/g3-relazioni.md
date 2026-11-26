---
id: g3-relazioni
giorno: 3
ordine: 1
titolo: Le quattro relazioni
minuti: 60
obiettivi:
  - Scegliere il lato owner e metterci JoinColumn o JoinTable
  - Leggere cascade, eager, onDelete e orphanedRowAction
  - Usare RelationId quando serve solo la chiave
---

Una relazione in TypeORM è una coppia. Un lato possiede la chiave (o la tabella ponte). L'altro è inverso: esiste per navigare, non per creare colonne.

## Molti a uno, uno a molti

Il libro ha un editore. La chiave `editore_id` sta su `libro`.

:::snippet apps/server/src/entities/libro.ts relazioni
:::

`@ManyToOne` con `@JoinColumn` è il lato owner. `@OneToMany` sull'editore non ha colonna. Se salvate solo l'array `editore.libri` senza toccare `libro.editore`, non state scrivendo la chiave, a meno di un cascade esplicito che non abbiamo messo.

`eager: true` sull'editore significa che ogni `find` di libri porta l'editore. Comodo sulla scheda, caro se un giorno elencate diecimila righe. Si mette sugli oggetti piccoli e stabili, non sulle collezioni.

`onDelete: "RESTRICT"` è la scelta del catalogo: non si cancella un editore che ha libri. `CASCADE` cancellerebbe i libri. `SET NULL` non è disponibile qui, perché la chiave non è nullable.

`orphanedRowAction: "delete"` sui contributi dice: se salvo un libro e il suo array `contributi` non contiene più una riga che prima c'era, quella riga si elimina. È facile cancellare autori senza volerlo, se caricate il libro senza i contributi e lo salvate. Per questo il banco non risalva il grafo intero.

## Uno a uno

Il profilo sta in un'altra tabella. La chiave `autore_id` è unica: un autore, un profilo.

:::snippet apps/server/src/entities/profilo-autore.ts uno-a-uno
:::

Il lato che ha `@JoinColumn` è l'owner. `cascade: true` sull'autore fa sì che salvare l'autore con `profilo` compilato salvi anche il profilo. Il seed fa così.

La tessera e il cliente sono lo stesso disegno.

## Molti a molti

Gli argomenti non hanno un ruolo, non hanno una data, non hanno niente che stia "fra" il libro e l'argomento. Basta la tabella ponte anonima:

:::snippet apps/server/src/entities/libro.ts argomenti
:::

`@JoinTable` sta su un solo lato. Metterlo su entrambi è un errore di mapping, non un rinforzo.

`@RelationId` riempie `editoreId` quando caricate il libro, senza un secondo oggetto se l'eager non ci fosse. Non è una colonna in più: è la chiave che c'è già, esposta come numero.

## Lazy

Una relazione lazy è tipizzata `Promise<Editore>` e si carica quando la attendete. Non la usiamo nel banco: obbliga ogni uso a un `await` e si combina male con `JSON.stringify` di una scheda. La forma esplicita è `relations` nella find, o una join nel QueryBuilder. Si vede che cosa parte.

:::errore
Dimenticare il lato inverso nella lambda, `(libro) => libro.editore`, e scrivere solo `() => Editore`. TypeORM non sa quale proprietà chiude il cerchio. In un one-to-many il cerchio serve.
:::

:::ricorda
Owner è chi ha JoinColumn o JoinTable. L'altro lato è una comodità di lettura. Le regole di cancellazione stanno sul vincolo, cioè sull'owner, e si ripetono nella migrazione.
:::

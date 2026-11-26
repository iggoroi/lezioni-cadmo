---
id: g3-attributi
giorno: 3
ordine: 2
titolo: La relazione che ha un dato
minuti: 40
obiettivi:
  - Riconoscere un many-to-many che non può essere una JoinTable
  - Modellare LibroAutore con un ruolo e un vincolo di unicità sulla coppia
  - Salvare la riga ponte come entità, non come array di oggetti
---

Calvino può essere l'autore di un libro e il curatore di un altro. Il dato "che cosa ha fatto" non sta né sul libro né sull'autore. Sta in mezzo. Una `@JoinTable` non ha posto per una colonna `ruolo`. Si scrive un'entità.

:::snippet apps/server/src/entities/libro-autore.ts ponte
:::

In questa versione di TypeORM l'opzione `primary` sulla relazione è ignorata: l'assegnazione è commentata in `RelationMetadata`. La tabella ha quindi un `id` proprio, e `@Unique` sulla coppia libro-autore impedisce due ruoli per la stessa persona sullo stesso libro. Se un autore dovesse essere insieme traduttore e curatore, quel vincolo andrebbe tolto. È una decisione di dominio, e va detta ad alta voce prima del decoratore.

`@RelationId` espone `libroId` e `autoreId` senza costringervi a passare dagli oggetti quando vi serve solo il numero.

## Come si salva

Non si fa `libro.autori = [calvino]` e `save(libro)`, perché `autori` non è un array di `Autore`. Si crea una `LibroAutore`:

```ts
await manager.save(manager.create(LibroAutore, {
  libro,
  autore,
  ruolo: RuoloAutore.Scritto,
}));
```

Per leggerli, `relations: { contributi: { autore: true } }`. Due livelli. Se prendete i libri e poi, in un ciclo, caricate i contributi, siete nel caso N+1: una query per l'elenco e una per ogni scheda. Si vede nel log se accendete `LOG_QUERY`.

## E il JoinTable allora?

Resta giusto per gli argomenti. Tenere entrambi i disegni nello stesso progetto è voluto. La domanda da farsi, prima di scegliere, è una sola: sulla ponte c'è un dato che non sia la coppia di chiavi? Se sì, entità. Se no, JoinTable.

:::attenzione
`orphanedRowAction: "delete"` sul one-to-many dei contributi cancella le righe ponte tolte dall'array. Un `save` distratto del libro, caricato senza contributi, può svuotare gli autori. Se non dovete riscrivere la ponte, non salvate il libro con quella collezione.
:::

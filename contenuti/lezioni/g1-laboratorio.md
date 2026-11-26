---
id: g1-laboratorio
giorno: 1
ordine: 5
titolo: Laboratorio, il primo libro
minuti: 70
esercizio: g1-libro
obiettivi:
  - Completare un'entità minima con chiave, titolo, isbn univoco e anno
  - Inserire, rileggere e ordinare tramite l'EntityManager
  - Leggere un errore di unicità come esito atteso
---

Il file è `laboratorio/esercizi/g1-libro.ts`. La verifica crea un database vuoto, accende `synchronize` solo lì, e chiama le vostre funzioni. Il catalogo di Cadmo non viene toccato.

## Contratto

La classe `Libro` ha `id` generato, `titolo` testuale, `isbn` testuale e univoco, `anno` intero. Scrivete il `type` nel decoratore.

`creaLibro(manager, dati)` restituisce l'id numerico.

`trovaPerIsbn(manager, isbn)` restituisce `{ titolo, anno }` oppure `null`.

`elencaTitoli(manager)` restituisce i titoli in ordine alfabetico.

Un secondo insert con lo stesso isbn deve fallire. Non catturate quell'errore dentro `creaLibro`: la verifica vuole vederlo uscire.

:::attenzione
`synchronize` in questo esercizio è un'impalcatura. Nel banco resta spento. Se vi abituate a "modifico la classe e la tabella si sistema", il giorno 5 sarà una sorpresa.
:::

:::errore
Mettere `@Column() titolo!: string` senza `type`. Con la compilazione usata in aula il metadato del design type può non esserci, e TypeORM risponde che il tipo della colonna non è definito. Scrivetelo.
:::

## Come provare

Salvate il file. In questa lezione, il pulsante di verifica. L'esito resta nel vostro profilo, col numero di tentativo. Il primo tentativo, sul file ancora vuoto, deve fallire: se passa, state eseguendo la soluzione.

:::database
Non cercate questa tabella `libro` in Adminer sul database `cadmo`. Quella del banco è un'altra, piena. La vostra vive pochi secondi nel database effimero e viene distrutta alla fine del test.
:::

:::esercizio
id: g1-libro

Completate `laboratorio/esercizi/g1-libro.ts` e lanciate la verifica. Il file di partenza compila e fallisce: è il comportamento atteso.
:::

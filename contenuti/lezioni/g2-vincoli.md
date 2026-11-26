---
id: g2-vincoli
giorno: 2
ordine: 2
titolo: Vincoli, embedded, archivio
minuti: 45
obiettivi:
  - Scrivere indice, unicità, check e il trigger sugli intervalli
  - Incorporare un valore senza una tabella
  - Archiviare un libro e rileggerlo con withDeleted
---

Il tipo TypeScript `anno: number` accetta 1200 e accetta 3.14. Il database no, se glielo avete detto. I decoratori di vincolo sono la copia, nel sorgente, di un vincolo che la migrazione deve creare davvero. Con `synchronize` spento, il decoratore da solo non altera MySQL.

## Indice, unique, check

Sulla classe `Libro` ci sono già:

- `@Unique("ux_libro_isbn", ["isbn"])`
- `@Check("ck_libro_anno", ...)`
- `@Index("ix_libro_titolo", ["titolo"])`

L'indice accelera e non impedisce i duplicati. L'unicità impedisce i duplicati e, su MySQL, è implementata con un indice. Il check rifiuta la riga. Il nome, messo a mano, è quello che userete per `DROP CHECK` o per riconoscerlo in un errore.

Un indice su un booleano (`chiuso`, `attiva`) spesso aiuta poco: se quasi tutte le righe hanno lo stesso valore, il pianificatore preferisce leggere la tabella. Il giorno 5 c'è uno script che lo fa vedere su trentamila righe, non sulle diciotto del seed.

## Intervalli che non si sovrappongono

Un `CHECK` guarda una riga sola. Il secondo prestito aperto della stessa copia è un conflitto fra righe: MySQL non ha un vincolo di esclusione per dirlo. Lo dice il trigger `ex_prestito_periodo`, `BEFORE INSERT` su `prestito`. Se l'intervallo `[iniziato_il, rientrato_il)` ne incontra un altro sulla stessa copia, il trigger lancia `SIGNAL` e l'insert non entra. Un prestito ancora aperto ha `rientrato_il` nullo: per il confronto vale come se finisse nel 9999.

Lo stesso trigger, se `protocollo` arriva a 0, assegna il numero successivo da `prestito_protocollo`. MySQL permette un solo trigger `BEFORE INSERT` per tabella, quindi le due regole stanno insieme.

È il motivo per cui il secondo prestito aperto fallisce anche se l'applicazione ha un bug. Il lock del giorno 4 serve a non arrivare all'errore in un modo caotico; il trigger serve a non fidarsi solo del lock.

:::database
In Adminer, sulla tabella `prestito`, aprite i trigger. Cercate `ex_prestito_periodo`. Senza, due prestiti aperti sulla stessa copia entrerebbero entrambi.
:::

## Embedded

`Indirizzo` non è un'entità. Non ha tabella. Le sue colonne finiscono su `editore`, col prefisso:

:::snippet apps/server/src/entities/indirizzo.ts embedded
:::

:::snippet apps/server/src/entities/editore.ts editore-indirizzo
:::

In tabella: `indirizzo_via`, `indirizzo_citta`, `indirizzo_cap`. Il prefisso evita lo scontro se un giorno sulla stessa riga ci fossero sede legale e magazzino. `prefix: false` lascia i nomi nudi: fatelo solo se la tabella è vostra e i nomi non collidono.

## Archivio

Archiviare è `softRemove`. Il libro sparisce dal catalogo e resta in tabella. Per la scheda di un ritirato serve `withDeleted`. Nel laboratorio di oggi lo fate su una classe vostra, `Volume`, così potete sbagliare senza toccare il seed.

:::ricorda
Tre livelli che possono accorgersi di un anno impossibile: il tipo (quasi mai), il servizio (se ci pensate), il CHECK (sempre, anche per uno script SQL). Il corso si fida del terzo.
:::

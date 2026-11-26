---
id: g2-laboratorio
giorno: 2
ordine: 4
titolo: Laboratorio, il volume
minuti: 60
esercizio: g2-volume
obiettivi:
  - Mettere su una classe date, versione, soft delete, check, indice e un embedded
  - Aggiornare il prezzo e osservare la versione
  - Distinguere l'elenco dei vivi dall'elenco con gli archiviati
---

File: `laboratorio/esercizi/g2-volume.ts`. Anche qui il database è effimero e la verifica usa `synchronize`, così potete concentrarvi sui decoratori. I nomi di colonna che la verifica si aspetta sono quelli della `SnakeNamingStrategy`, la stessa del banco. TypeORM, su MySQL, non emette i `CHECK` durante `synchronize`: il driver li salta, anche se MySQL 8 li esegue. La verifica legge il decoratore e li aggiunge con `ALTER TABLE` prima di provare l'anno 1200.

## La classe Volume

- `titolo` varchar, con un indice. Su MySQL un indice vuole una lunghezza: `text` non basta
- `anno` int, con un check fra 1450 e 2100. Nel decoratore gli identificatori vanno fra backtick
- `prezzo` decimal
- `scheda` json
- `collocazione` embedded, prefisso `collocazione`, campi `sala` e `palchetto`. In tabella le colonne si chiamano `collocazione_sala` e `collocazione_palchetto`
- `creatoIl`, `aggiornatoIl` come datetime, nomi `creato_il` e `aggiornato_il`
- `archiviatoIl` come delete date, nome `archiviato_il`
- `version` come version column

## Le funzioni

`salvaVolume` scrive e restituisce l'id. La versione iniziale è 1.

`aggiornaPrezzo` carica, cambia il prezzo, salva, restituisce la nuova versione (2).

`archivia` fa un soft remove.

`titoliAttivi` non mostra gli archiviati. `titoliTutti` sì.

Un volume con anno 1200 deve far fallire il salvataggio.

:::errore
Chiamare `delete` o `remove` dentro `archivia`. La verifica cerca la riga fra i `withDeleted`. Se l'avete cancellata davvero, non c'è più.
:::

:::esercizio
id: g2-volume

Completate la classe e le cinque funzioni, poi verificate. Se l'elenco delle colonne mancanti è lungo, è il primo messaggio utile: non è ancora un errore di MySQL.
:::

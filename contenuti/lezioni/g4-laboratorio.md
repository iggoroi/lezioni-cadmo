---
id: g4-laboratorio
giorno: 4
ordine: 5
titolo: Laboratorio, il prestito
minuti: 40
esercizio: g4-prestito
obiettivi:
  - Prestare una copia dentro una transazione, con lock
  - Scrivere la traccia nella stessa transazione
  - Dimostrare il rollback con un guasto voluto
---

Modello in `laboratorio/supporto/prestito.ts`: copia, cliente, prestito, traccia. È più piccolo del banco e non ha il trigger del banco. La verifica, dopo aver sincronizzato, aggiunge la colonna generata `copia_aperta`: vale `copia_id` finché il prestito è aperto, `NULL` quando rientra. L'indice unico su quella colonna è la rete, perché MySQL non ha indici parziali. La transazione è quello che dovete scrivere voi.

File: `laboratorio/esercizi/g4-prestito.ts`.

## presta

`presta(ds, copiaId, clienteId)` restituisce l'id del prestito. Dentro una transazione: lock sulla copia, rifiuto se c'è già un prestito con `rientratoIl` nullo, insert del prestito, insert della traccia con `azione: "prestito"` e `copiaId`.

Due chiamate simultanee sulla stessa copia: una sola deve riuscire, e la traccia deve restare una. Se scrivete la traccia fuori dalla transazione, un tentativo fallito può lasciarla lì e la verifica ve lo dice.

## prestaPoiFallisce

Stessa scrittura, poi un `throw`. Alla fine non deve restare né il prestito di quella copia né una traccia nuova. È il test del rollback. Un `try/catch` che inghiotte l'errore e fa comunque commit lo fa fallire.

:::errore
Prendere il repository da `ds` dentro la transazione, invece che dal `manager` del callback. La traccia può committare anche quando il prestito no, perché è un'altra connessione del pool.
:::

:::esercizio
id: g4-prestito

Il modello non si modifica, salvo che lo abbiate rotto. Si completano le due funzioni. La verifica lancia i due prestiti in parallelo: non basta provarne uno solo a mano.
:::

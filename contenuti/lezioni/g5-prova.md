---
id: g5-prova
giorno: 5
ordine: 4
titolo: Prova, la prenotazione
minuti: 70
esercizio: g5-prenotazione
obiettivi:
  - Scrivere una migrazione con up e down
  - Prenotare una copia che è già in prestito, sotto lock
  - Leggere la disponibilità dalla view, non da un conteggio fatto a mano
---

La copia è fuori. Qualcuno la vuole al rientro. Non è un secondo prestito: è una prenotazione, e deve esistere come tabella solo dopo la vostra migrazione. Il banco ce l'ha già, nel codice di riferimento. Voi la ricostruite sul database effimero della verifica, che applica le migrazioni del corso fino alle view, e poi la vostra.

File: `laboratorio/esercizi/g5-prenotazione.ts`.

## MigrazionePrenotazione

`up` crea `prenotazione` con `id`, `copia_id`, `cliente_id`, `creata_il`, `soddisfatta_il`, `annullata_il`. Le due date di chiusura sono nullable. La colonna generata `chiave_attiva` impedisce due prenotazioni aperte della stessa coppia copia-cliente. Aperto significa entrambe le date nulle.

`down` elimina la tabella.

Potete copiare la forma della migrazione del banco e cambiarla: capirla è il punto, non ricordarla a memoria. I nomi delle colonne, invece, sono un contratto. La verifica li controlla.

## prenota

`prenota(ds, copiaId, clienteId)` restituisce l'id. Dentro una transazione prendete il lock sulla riga di `copia` (`SELECT ... FOR UPDATE`). Se esiste già una prenotazione aperta per quella coppia, lanciate un errore. Altrimenti inserite.

La copia del test ha un prestito aperto. La prenotazione deve riuscire lo stesso: si prenota proprio perché non è in scaffale.

## copiaDisponibile

`copiaDisponibile(ds, copiaId)` è true se la riga compare in `copie_disponibili`. Nel test deve essere false. Non riscrivete la definizione di "disponibile": la view c'è già.

:::attenzione
Il lock è sulla copia, non sulla prenotazione che ancora non esiste. Due prenotazioni simultanee dello stesso cliente si serializzano sul `FOR UPDATE` e l'indice unico è la rete se il controllo vi sfugge.
:::

:::esercizio
id: g5-prenotazione

Settanta minuti, verifica quando siete pronti. Un fallimento di `up` arriva col messaggio di MySQL: si legge prima di rilanciare a caso.
:::

---
id: g5-chiusura
giorno: 5
ordine: 5
titolo: Che cosa non rifare
minuti: 10
obiettivi:
  - Nominare la fase delicata di un rilascio di schema
  - Lasciare il corso con un criterio, non con un elenco
---

Su una tabella piccola, quasi ogni errore di migrazione si rifà. Su una tabella grande, no. Il criterio di questi cinque giorni, detto in una frase: lo schema si cambia per passi che si possono fermare, e la scrittura che conta sta in una transazione di cui conoscete il lock e il vincolo.

La fase delicata, in Cadmo, è `VALIDATE`. Prima la colonna c'è e il mondo vecchio funziona ancora. Dopo, o il vincolo vale per tutti, o non è stato aggiunto. Non c'è una terza forma in cui metà delle righe è controllata e metà no, salvo il momento, breve e esplicito, di un check `NOT VALID`.

Il resto del corso è lo stesso criterio applicato ad altre scale. Il listener che non parte, la traccia scritta sul manager sbagliato, l'albero salvato senza chiusura, l'indice che il pianificatore ignora: sono tutti casi in cui il codice sembra a posto e il database ha fatto un'altra cosa. Si va a guardare lì.

Segnate la lezione. Se la prova della prenotazione è verde, la giornata è chiusa.

---
id: g4-transazioni
giorno: 4
ordine: 3
titolo: QueryRunner e transazioni
minuti: 40
obiettivi:
  - Aprire, chiudere e rilasciare un QueryRunner
  - Confrontarlo con dataSource.transaction
  - Tenere il prestito e il suo audit nella stessa transazione
---

Una transazione è una promessa del database: o entra tutto, o non entra niente. TypeORM non la apre da solo attorno a due `save` successivi. Due `save` sono due transazioni, se non le avete messe voi nello stesso recinto.

Il prestito del banco usa il QueryRunner, perché è l'oggetto da vedere almeno una volta: connessione, inizio, corpo, commit o rollback, rilascio.

:::snippet apps/server/src/servizi/prestiti.ts query-runner
:::

Il corpo è separato, così la stessa regola si potrebbe chiamare anche dalla forma breve:

:::snippet apps/server/src/servizi/prestiti.ts nucleo
:::

`pessimistic_write` sulla copia è `SELECT ... FOR UPDATE`. La seconda richiesta di prestito, sulla stessa copia, aspetta. Quando la prima ha committato, la seconda vede il prestito aperto e rifiuta. Il trigger `ex_prestito_periodo` è la rete sotto: se il lock mancasse e i due insert partissero insieme, MySQL ne rifiuterebbe uno. Meglio rifiutare con un messaggio vostro, e avere comunque il trigger.

## La forma breve

```ts
await ds.transaction("READ COMMITTED", async (manager) => {
  return eseguiPrestito(manager, copiaId, clienteId);
});
```

Fa gli stessi passi e rilascia lei il runner. È quella da usare quando non vi serve tenere il runner per una query successiva. L'isolamento si può passare anche qui. `READ COMMITTED` è il default di InnoDB: ogni statement vede i dati già committati. `SERIALIZABLE` farebbe fallire una delle due transazioni in conflitto, da ritentare. Per il prestito, il lock sulla riga è più chiaro da spiegare che un retry.

:::snippet apps/server/src/esempi/transazione-breve.ts transazione-breve
:::

## Rollback

Se `eseguiPrestito` lancia, si fa rollback. Il subscriber dell'audit scrive la `Traccia` con `event.manager`, cioè lo stesso manager della transazione. Se il prestito torna indietro, torna indietro anche la traccia. Se il subscriber usasse `ds.manager` invece dell'evento, la traccia committerebbe per conto suo e vi ritrovereste un audit di un prestito che non esiste.

`release` sta nel `finally`. Senza, la connessione resta fuori dal pool. Un laboratorio che dimentica il release, dopo qualche decina di clic, smette di rispondere e sembra che MySQL sia spento.

:::errore
`FOR UPDATE` su una query che fa left join. Il lock va sulla riga che state per modificare, non su un join decorativo. Si blocca la riga della copia, da sola, e il resto si legge dopo.
:::

---
id: g5-migrazioni
giorno: 5
ordine: 2
titolo: Migrazioni
minuti: 60
obiettivi:
  - Leggere show, run e revert
  - Spezzare un cambio pericoloso in espansione e completamento
  - Far fallire il CHECK di proposito e ripartire
---

Una migrazione è una classe con `up` e `down`, e un nome che finisce con un timestamp. TypeORM registra in `migrations` quelle già applicate. `runMigrations` esegue le altre. Su MySQL il DDL chiude da solo la transazione: le classi del corso dichiarano `transaction = false`. Se `up` lancia a metà, le istruzioni già eseguite restano. Le migrazioni precedenti restano.

Le cinque del banco, in ordine: schema iniziale, colonna `condizione` aggiunta, vincolo e backfill, view, prenotazioni.

## Espandere, poi chiudere

Aggiungere `condizione integer NOT NULL` su una `copia` già piena fallisce, perché le righe vecchie non hanno un valore. Farlo in un colpo solo con un `DEFAULT` riempie anche lo storico, e non potete più distinguere "non ancora classificato" da "usato". La libreria vuole un altro criterio: i libri anteriori al 1950, se nessuno ha detto niente, sono da restaurare.

Prima release. La colonna nasce nullable. Il default vale per gli insert nuovi, non riscrive il passato.

:::snippet apps/server/src/migrations/1732300001000-condizione-espandi.ts espandi
:::

Seconda release. Il backfill tocca solo i `NULL`. Poi il `CHECK` entra e MySQL lo valuta su tutte le righe, subito. Poi la colonna diventa `NOT NULL`. Non c'è un `NOT VALID`: o il vincolo passa su tutto lo storico, o l'`ALTER` fallisce.

:::snippet apps/server/src/migrations/1732300002000-condizione-completa.ts completa
:::

Se in tabella c'è un 4, l'`ALTER` del `CHECK` fallisce. Il backfill dei `NULL` è già stato eseguito e resta, perché il DDL ha chiuso la transazione prima. La prima migrazione resta applicata: la colonna c'è, il vincolo no. Si corregge il 4, si rilancia. Non si riparte da zero.

`down` della seconda toglie il vincolo e il `NOT NULL`, e lascia i valori. `down` della prima toglie la colonna e i valori con lei. Sono due gesti diversi: ripristinare lo schema non è recuperare i dati.

## Comandi

Nel container `app`, dalla cartella del server:

```text
npx typeorm-ts-node-commonjs migration:show -d src/data-source.ts
npx typeorm-ts-node-commonjs migration:run -d src/data-source.ts
npx typeorm-ts-node-commonjs migration:revert -d src/data-source.ts
```

`revert` toglie solo l'ultima. Cinque revert cancellano anche studenti e progressi, perché stanno nella prima migrazione. In aula non si prova sulla libreria viva.

:::database
L'area docente ha il pulsante della dimostrazione: crea un database a parte, inserisce una condizione 4, fa fallire il CHECK, corregge, riprova. Il testo dell'errore è quello di MySQL, non un riassunto.
:::

:::errore
Generare la migrazione col comando `migration:generate` e committarla senza leggerla. Il generatore confronta entità e database e propone di tutto, inclusi vincoli che aveva già. Nel corso le migrazioni si scrivono, si leggono e si provano. Il generatore, se lo usate, è una bozza.
:::

## La prenotazione

L'ultima migrazione del banco crea `prenotazione` e un indice unico sulle prenotazioni ancora aperte. MySQL non ha gli indici parziali: la colonna generata `chiave_attiva` vale `copia-cliente` finché `soddisfatta_il` e `annullata_il` sono nulli, e `NULL` quando la prenotazione si chiude. Un indice unico ammette più `NULL`, quindi le prenotazioni chiuse non si pestano. La colonna è `VIRTUAL`: se fosse `STORED` e leggesse `copia_id` e `cliente_id`, InnoDB rifiuterebbe le chiavi esterne. Due aperte sulla stessa coppia sì. La prova di oggi ve lo fa scrivere.

:::snippet apps/server/src/migrations/1732300004000-prenotazione.ts prenota
:::

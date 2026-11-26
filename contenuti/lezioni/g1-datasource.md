---
id: g1-datasource
giorno: 1
ordine: 3
titolo: Il DataSource
minuti: 40
obiettivi:
  - Leggere le opzioni che tengono in piedi Cadmo
  - Sapere quando partono initialize, le migrazioni e il seed
  - Spiegare perché synchronize è spento
---

Il `DataSource` è l'oggetto che conosce il database. Non è una connessione già aperta: finché non chiamate `initialize()`, non ha parlato con MySQL. All'avvio `index.ts` fa, in ordine: carica le lezioni, `initialize`, `runMigrations`, seed se la libreria è vuota, poi apre la porta 8080.

:::snippet apps/server/src/data-source.ts opzioni
:::

## Le opzioni che contano

`url` arriva da `DATABASE_URL`. Nel compose punta al servizio `db`, non a localhost: localhost, dentro il container, è il container stesso.

`entities` è la lista esplicita. Niente glob. Si vede che cosa entra nel modello, incluse le view e le tabelle del corso (`corso_studente`, i progressi).

`migrations` è un'altra lista esplicita. L'ordine lo dà il numero nel nome della classe, non l'ordine dell'array, ma tenerle in ordine aiuta chi legge.

`namingStrategy` traduce `creatoIl` in `creato_il` quando non avete scritto `name`. Nel codice del banco i nomi di colonna importanti sono comunque espliciti: la strategia è la rete di sicurezza, non una scusa per non guardarli.

`synchronize: false` è la scelta del corso. Con `true`, TypeORM altera le tabelle perché somiglino alle classi. In sviluppo sembra un risparmio. Su un database che ha già prestiti, è il modo più rapido per perdere una colonna. Lo schema cambia solo con le migrazioni. L'unica eccezione è il database effimero degli esercizi del primo e del secondo giorno: lì la verifica può sincronizzare, e la lezione di laboratorio lo dice.

`subscribers` registra l'audit. I listener, invece, stanno sulle classi e non si elencano qui.

`cache` è una memoria nel processo, cinque secondi. Non è Redis. Serve a vedere il meccanismo senza un altro servizio. Sotto, nella giornata 5.

## Initialize e destroy

`initialize` apre il pool, legge i metadati dei decoratori, non crea tabelle. `runMigrations` applica quelle mancanti. Su MySQL il DDL chiude da solo la transazione, e le migrazioni del corso dichiarano `transaction = false`. `destroy` chiude il pool: negli script e nelle verifiche va chiamato, altrimenti il processo resta appeso.

:::errore
Dimenticare `await ds.initialize()` e chiamare subito un repository. L'errore parla di connessione non stabilita, e sembra un problema di Docker.
:::

:::database
In Adminer, dopo il primo avvio, la tabella `migrations` elenca le cinque migrazioni. Se non c'è, l'app non è arrivata a `runMigrations`. Guardate il log del servizio `app`.
:::

## Logging

Con `LOG_QUERY=1` ogni frase SQL finisce nel log. Utile quando una `find` con tre `relations` produce un join che non vi aspettavate. In condizioni normali restano solo gli errori: una libreria che cerca un titolo non deve riempire la console.

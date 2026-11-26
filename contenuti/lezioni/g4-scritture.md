---
id: g4-scritture
giorno: 4
ordine: 2
titolo: Scrivere con il builder
minuti: 40
obiettivi:
  - Fare insert, update e delete senza passare da save
  - Sapere che quei comandi non chiamano i listener, salvo richiesta
  - Caricare una relazione many-to-many dal relation builder
---

`save` carica il ciclo di vita dell'entità: listener, versione, date, subscriber. Il QueryBuilder di scrittura è una frase SQL. È quello che volete per un aggiornamento di massa. È quello che non volete se contavate sul `@BeforeUpdate` per ripulire un titolo.

La dimostrazione del banco inserisce una traccia, la aggiorna, la cancella, e poi fa rollback. Non resta nulla. Il pezzo di scrittura è questo:

:::snippet apps/server/src/servizi/report.ts scritture
:::

`callListeners(false)` è esplicito. Il default di un update del builder, in questa versione, non passa dall'entità: non c'è un'entità caricata su cui chiamare `@BeforeUpdate`. Anche con `callListeners(true)`, TypeORM emette gli eventi, ma non applica le modifiche fatte dentro il listener a un oggetto che non ha letto. Se la regola deve valere, o usate `save`, o ripetete la regola nella query.

La dimostrazione "titolo silenzioso" fa vedere il complemento: un update che rimette a posto il titolo e non lascia traccia nel diario dell'entità.

:::snippet apps/server/src/servizi/catalogo.ts silenzioso
:::

## Relation QueryBuilder

Per la many-to-many degli argomenti c'è un builder dedicato, che aggiunge e toglie righe della ponte senza caricare il libro:

:::snippet apps/server/src/servizi/catalogo.ts relation-qb
:::

`of(libroId).add(argomentoId)` e `.remove(argomentoId)` sono l'altra metà. La scheda del banco usa `loadMany` per non dipendere da una join in più nella find principale. È una query in più, voluta e visibile.

:::ricorda
Builder per gli insiemi e per le frasi che `save` non sa dire. `save` per la singola riga di cui vi interessa il ciclo di vita. Mischiarli sulla stessa regola di business è il modo in cui il diario dell'entità e la tabella smettono di coincidere.
:::

Sul banco, in fondo, la sezione Dimostrazioni esegue queste due prove sul database vero, la seconda rimettendo il titolo com'era, la prima dentro un rollback.

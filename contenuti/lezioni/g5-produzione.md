---
id: g5-produzione
giorno: 5
ordine: 3
titolo: Cache, nomi, repliche
minuti: 30
obiettivi:
  - Dire che cosa memorizza la cache delle query e che cosa no
  - Leggere la naming strategy senza subirla
  - Sapere che una replica di lettura non è un secondo DataSource magico
---

Tre pezzi che in un progetto vero arrivano tardi, e che è meglio avere visto prima che servano.

## Cache

La cache del DataSource memorizza il risultato di una query, non l'entità "viva". Un `save` non la invalida da solo, salvo che non le diciate l'identificatore e poi la rimuoviate. Per questo la durata, nel banco, è di pochi secondi, e solo sulla ricerca per testo.

L'implementazione è in memoria al processo. Due istanze dell'app non la condividono. Un Redis si mette nello stesso punto, cambiando provider, quando il processo non è più uno solo.

:::snippet apps/server/src/cache/memoria.ts memoria
:::

Non ci si mette il prestito. Una disponibilità vecchia di cinque secondi è il bug "la copia risultava libera".

## Nomi

`SnakeNamingStrategy` traduce ciò che non avete nominato. `creatoIl` diventa `creato_il`. Un `name: "creato_il"` esplicito resta com'è. Le relazioni producono `editore_id`. La chiusura dell'albero si chiama `categoria_closure`.

Averla nel DataSource non dispensa dal leggere la migrazione. Se il decoratore dice una cosa e lo SQL un'altra, vince lo SQL, e l'app fallisce alla prima query. Si allineano. Non si "aspetta che la strategy sistemi il database": la strategy sistema solo i nomi generati da TypeORM.

## Repliche

Un MySQL di lettura, in ritardo di qualche secondo, si dichiara così. Le select possono andare allo slave, le scritture al master. TypeORM lo fa se configurate `replication`. Cadmo non ha un secondo MySQL: il file sotto non è collegato.

:::snippet apps/server/src/esempi/repliche.ts repliche
:::

Il ritardo della replica ha lo stesso effetto della cache: potete leggere una copia libera che il master ha già prestato. I prestiti si leggono e si scrivono sul master. La replica, se un giorno c'è, è per il catalogo.

:::ricorda
Cache e replica peggiorano la freschezza per alleggerire il master. Si mettono sulle letture che possono essere vecchie di un attimo. Il prestito non è fra quelle.
:::

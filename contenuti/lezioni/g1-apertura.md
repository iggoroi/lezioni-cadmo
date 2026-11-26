---
id: g1-apertura
giorno: 1
ordine: 1
titolo: La sala e il banco
minuti: 15
obiettivi:
  - Avviare lo stack e aprire il corso col proprio nome
  - Distinguere il codice di riferimento dal laboratorio
  - Sapere dove sono i progressi
---

Cadmo è una libreria. Il corso e il gestionale sono la stessa applicazione: a sinistra le giornate, in fondo al menu il banco. Il banco è già completo. Serve a vedere dove si arriva, non a essere riscritto durante gli esercizi.

Se arrivate dal preludio, `prezzo: string` e l'unione `1 | 2 | 3` li avete già scritti. Da qui il tipo non basta più: lo schema lo tiene MySQL.

## Due posti, un solo dominio

Il codice che fa funzionare prestiti, schede e report sta in `apps/server/src`. Gli esercizi stanno in `laboratorio/esercizi`. La verifica non tocca il database della libreria: ne crea uno effimero, ci esegue il vostro file e lo butta via.

:::attenzione
Se un esercizio non passa, il banco continua a funzionare. Non è un secondo progetto. È la stessa libreria, con i buchi da riempire altrove.
:::

## Progressi

Il nome che scrivete all'ingresso è un profilo su questa postazione. I progressi stanno nel volume MySQL di questo compose. Un'altra persona, sullo stesso computer, esce e ne crea uno nuovo.

Se la postazione ha `AULA_URL` e `CODICE_AULA`, ogni verifica superata viene anche mandata all'istanza del docente. Se la rete non risponde, il voto locale resta.

## Oggi

Quindici minuti per questo giro: compose acceso, profilo creato, banco aperto su un libro, Adminer su `http://localhost:8081` (sistema MySQL, server `db`, utente `aula`, password `aula`, database `cadmo`). Poi si parte dal DataSource.

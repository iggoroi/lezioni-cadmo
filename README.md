# Cadmo · TypeScript e TypeORM

Un preludio di TypeScript, poi cinque giornate, una libreria. TypeORM 0.3.31, TypeScript 5.9, MySQL 8.4. Dopo la prima build lo stack funziona anche senza rete. Il preludio non usa il database: la verifica dell'esercizio `ts-scheda` resta nel processo.

Serve Docker con Compose.

```powershell
docker compose up -d --build
```

Poi aprite:

- corso e banco: http://localhost:8080
- Adminer: http://localhost:8081 (sistema MySQL, server `db`, utente `aula`, password `aula`, database `cadmo`)

All'ingresso scrivete il vostro nome. I progressi restano nel volume di questa postazione. Gli esercizi si modificano in `laboratorio/esercizi` e si verificano dal pulsante nella lezione: il controllo usa un database effimero e non tocca il catalogo.

Il banco usa il codice in `apps/server/src`. Non va riscritto per fare gli esercizi.

Per spegnere: `docker compose stop`. Per rifare il seed da zero, e perdere i progressi di questa postazione: `docker compose down -v` e poi di nuovo `up`.

La guida del docente è `Guida-docente.md`. La password docente di default è `cadmo-docente`.

# Guida docente

Un preludio di TypeScript, poi cinque giornate. La scaletta con i minuti è anche nella pagina Oggi dello studente. Voi avete in più questa pagina: che cosa provocare, che cosa non toccare, come raccogliere l'aula.

Password: `cadmo-docente`, variabile `DOCENTE_PASSWORD`. Le soluzioni si aprono dall'area docente e stanno in `soluzioni/`. Se distribuite uno zip senza quella cartella, le verifiche funzionano lo stesso: non importano le soluzioni, importano il file dello studente. I test ufficiali, sul vostro computer, sono:

```powershell
docker compose exec app npm run verifica:soluzioni
```

Devono stampare un JSON con `"ok": true`.

## Prima dell'aula

`docker compose up -d --build` sulla macchina da proiettare. Il primo avvio scarica le immagini e installa le dipendenze: fatelo con la rete. Poi il volume MySQL tiene schema, seed e progressi.

Adminer sulla porta 8081. Mostratelo il primo quarto d'ora, accanto al banco: la stessa riga, due modi di guardarla.

Non lanciate `migration:revert` a ripetizione sul database proiettato. Cinque revert cancellano anche i profili, perché stanno nella prima migrazione. La dimostrazione del CHECK è un pulsante nell'area docente e usa un database a parte.

## TypeScript — prima di TypeORM

Nella spina è il blocco sopra il giorno 1. Un profilo nuovo parte da lì: finché quelle lezioni non sono superate, Oggi resta sul preludio.

- 0:00 Perché TypeScript non sostituisce MySQL. `prezzo` è `string`. `any` non si usa.
- 0:15 Unioni di letterali, opzionale contro `null`. La condizione della copia è `1 | 2 | 3`.
- 0:40 Funzioni, `async`, `unknown`. L'errore `Da completare` è quello del file di partenza.
- 1:05 Pausa.
- 1:15 Classi, `this`, il `!` sulle proprietà che TypeORM riempie dopo. Non è un valore di default.
- 1:35 Decoratori. La chiocciola gira all'import del file, non al `save`. `experimentalDecorators` e `emitDecoratorMetadata` sono nel `tsconfig`. Con `transpileOnly` il tipo di design può mancare: per questo dal giorno 1 il `type` di `@Column` si scrive a mano.
- 1:50 Laboratorio `ts-scheda`. Nessun database: il primo clic deve fallire. Se passa, stanno guardando `soluzioni/`.

All'ingresso del giorno 1, sulla pagina Oggi, c'è il check di TypeScript. Quattro domande, non si vota.

## Giorno 1 — DataSource e entità

- 0:00 Apertura. Compose già su. Profilo. Banco: aprite *Il nome della rosa* e un prestito. Dite che questo è il punto di arrivo e che oggi si parte dalla connessione.
- 0:15 ORM. Active Record nel file di esempio, Data Mapper nel banco. Non è un dibattito di stile: nel laboratorio useranno il manager.
- 0:40 DataSource. Proiettate `apps/server/src/data-source.ts`. `synchronize` spento. `LOG_QUERY=1` solo se volete far vedere una query, poi rimettetelo a 0 e riavviate l'app: `docker compose restart app`.
- 1:20 Pausa.
- 1:30 Entità. Chiave generata, tipo della colonna diverso dal tipo TypeScript (`prezzo` è stringa e `decimal`).
- 2:20 Laboratorio `g1-libro`. Il primo clic di verifica deve fallire. Se passa, stanno guardando `soluzioni/`.
- 3:30 Find, `extend`, differenza fra repository del DataSource e manager della transazione. Per oggi basta dirlo: lo useranno sul serio il giorno 4.

Errore utile: in `laboratorio/esercizi/g1-libro.ts` togliete `unique: true` dall'isbn, se qualcuno è già avanti, e fate rilanciare. Il duplicato deve essere rifiutato.

## Giorno 2 — Decoratori

- 0:00 Pagina Oggi, ripasso del giorno 1, cinque domande. Non si vota: si vede chi ha saltato il DataSource.
- 0:20 Colonne di data, versione, virtuale, protocollo assegnato dal trigger. Il diario del libro è `select: false`: non è sulla ricerca, è sulla scheda.
- 1:10 Pausa.
- 1:20 Vincoli. In Adminer aprite `prestito` e il trigger `ex_prestito_periodo`. Embedded: `indirizzo_via` su `editore`. Soft delete: non cancellate un libro del seed; il laboratorio ha la sua classe.
- 2:05 Ereditarietà. Cercate insieme la tabella `vendita` e non trovatela. C'è `movimento`, colonna `tipo`.
- 2:40 Laboratorio `g2-volume`. L'anno 1200 deve fallire. `archivia` è un soft remove: se usano `remove`, la verifica non ritrova la riga.
- 3:40 Mappa dei decoratori. Dieci minuti per cercare `@Check` dalla pagina, senza scorrere i file.

## Giorno 3 — Relazioni e alberi

- 0:00 Ripasso.
- 0:20 Le quattro relazioni sul libro vero. Owner, `JoinColumn`, `JoinTable`, `eager` sull'editore, `RelationId`.
- 1:20 Pausa.
- 1:30 `LibroAutore` e il ruolo. Domanda da fare in aula, prima del codice: "sulla ponte c'è un dato che non sia la coppia di chiavi?"
- 2:10 Alberi. In Adminer, `categoria_closure`. Fate vedere la riga di un nodo verso se stesso. Nested set e materialized path sono nel sorgente di esempio e non sono nel database: ditelo, altrimenti qualcuno le cerca.
- 2:50 Laboratorio `g3-relazioni`. L'errore più frequente è includere Narrativa fra i discendenti.
- 3:35 N+1, lato inverso che non scrive, albero salvato senza chiusura. Se avete tempo, accendete `LOG_QUERY` e aprite una scheda.

## Giorno 4 — Query, transazioni, eventi

- 0:00 Ripasso.
- 0:20 QueryBuilder in lettura, sulla view delle copie disponibili.
- 1:10 Pausa.
- 1:20 Sul banco, sezione Dimostrazioni: insert/update/delete con rollback, e l'update senza listener. Il titolo del primo libro torna com'era. Il diario non si allunga.
- 2:00 Prestito. Due studenti, o due clic ravvicinati, sulla stessa copia: uno solo entra. Il trigger `ex_prestito_periodo` è sotto il lock. Provocato: prestate una copia già fuori. Il messaggio è "Questa copia è già in prestito".
- 2:40 Listener e subscriber. Il pulsante "Ciclo di vita di un libro" crea una bozza, la aggiorna, la archivia, la ripristina, la cancella. In audit resta la traccia. `AfterInsert` non riscrive la riga.
- 3:20 Laboratorio `g4-prestito`. Due prestiti in parallelo e un guasto che deve annullare sia il prestito sia la traccia. Se la traccia resta, hanno scritto fuori dal manager della transazione.

## Giorno 5 — Schema nel tempo

- 0:00 Ripasso, un po' più corto.
- 0:15 View e riepilogo. Pulsante "Aggiorna il riepilogo" sul banco: senza, il conteggio mente dopo un prestito nuovo. Poi lo script dei piani, da PowerShell, nella cartella del corso:

```powershell
Get-Content -Raw scripts/prestazioni.sql | docker compose exec -T db mysql -uaula -paula --table cadmo
```

Usa una tabella temporanea. Non sporca il catalogo. Fate leggere la scansione e il piano dopo l'indice.

- 1:00 Pausa.
- 1:10 Migrazioni. Proiettate espansione e completamento di `condizione`. Poi, nell'area docente, "Prova il fallimento": un 4 fa cadere il CHECK, la correzione fa passare la seconda prova. La prima migrazione, in quello scenario, era già applicata.
- 2:10 Cache in memoria, naming strategy, il file delle repliche che non è collegato. Una frase: il prestito non si legge da una cache.
- 2:40 Prova `g5-prenotazione`, settanta minuti. La copia del test è già in prestito: la prenotazione deve riuscire lo stesso, la view deve dire che non è disponibile, la seconda prenotazione dello stesso cliente deve fallire, `down` deve togliere la tabella.
- 3:50 Chiusura. Un giro di tavolo: qual è la fase in cui vi fermereste, su una tabella grossa. La risposta attesa è `VALIDATE`, non "il primo `ADD COLUMN`".

## Aula in rete

Voi, sul computer proiettato, seconda istanza solo se volete tenere i progressi separati da quelli locali. Di solito basta una istanza: gli studenti lavorano ognuno sul proprio compose, e vi mandano l'esito.

Sui loro `.env`, o nell'ambiente prima di `docker compose up`:

```text
AULA_URL=http://host.docker.internal:8080
CODICE_AULA=aula-its
```

`host.docker.internal` è il vostro computer visto dal loro container, se il corso gira sul vostro IP e loro sono sulla stessa rete sostituite con `http://192.168.x.x:8080`. Sulla vostra istanza `CODICE_AULA` deve essere lo stesso valore, altrimenti l'endpoint risponde 404 o 401. Gli esiti comparono in "Progressi arrivati dall'aula". Se la rete cade, a loro resta il profilo locale.

Per una seconda istanza davvero separata, con il suo database:

```powershell
$env:CODICE_AULA = "aula-its"
docker compose -p cadmo-aula -f compose.yaml -f compose.aula.yaml up -d --build
```

Ascolta sulla porta 8090. Adminer di quella istanza sulla 8082.

## Reset

Un profilo: area docente, Azzera. Tutto il database didattico, progressi compresi: `docker compose down -v` e `docker compose up -d`. Lo schema viene ricreato dalle migrazioni e il seed riparte solo se non ci sono editori.

---
id: g3-errori
giorno: 3
ordine: 5
titolo: Errori che si vedono il giorno dopo
minuti: 25
obiettivi:
  - Riconoscere un N+1 nel log
  - Non salvare il lato inverso aspettandosi una chiave
  - Evitare il prodotto cartesiano di una join multipla
---

Tre errori, tutti già possibili con quello che avete scritto oggi. Nessuno è un'eccezione di TypeScript. Il codice compila.

## N+1

Elenco dei libri, poi per ciascun libro una query degli autori. Con diciotto titoli non si sente. Con il log acceso si conta. La cura è dire le `relations` nella find, o una join nel QueryBuilder, non un `await` nel ciclo.

Il rovescio della cura è il join che moltiplica. Libro con due autori e tre argomenti, in una sola select con entrambe le collezioni, può restituire sei righe per un libro. `find` con `relations` spesso spezza le collezioni in query separate proprio per evitarlo. Se costruite voi la query, e poi fate `getRawMany`, le righe vanno riassemblate. `getMany` ci prova. Controllate i numeri.

## Il lato che non scrive

Assegnare `editore.libri.push(libro)` e salvare l'editore non scrive `libro.editore_id`, se il cascade non c'è. Il libro resta senza editore, o con l'editore di prima. Si assegna `libro.editore` e si salva il libro. È noioso da ripetere e evita una classe di bug.

## L'albero salvato a metà

Visto nella lezione precedente, e vale la pena ripeterlo qui perché è il bug che in Adminer sembra "tutto a posto": `genitore_id` è pieno, la chiusura è vuota, la pagina delle categorie non annida. Il rimedio non è una query di riparazione scritta di fretta. È usare il repository dell'albero.

:::ricorda
Quando una lettura mente, guardate nell'ordine: il lato owner, il log delle query, la tabella di chiusura. Quasi sempre è uno dei tre, non "TypeORM che si è perso un libro".
:::

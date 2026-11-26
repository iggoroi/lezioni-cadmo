---
id: ts-classi
giorno: 0
ordine: 4
titolo: Classi
minuti: 20
obiettivi:
  - Dichiarare campi e assegnarli nel costruttore
  - Leggere il punto esclamativo sulle proprietà che riempie TypeORM
  - Tenere un metodo attaccato all'istanza
---

Una classe mette insieme dati e operazioni. I campi si dichiarano, e con `strict` vanno assegnati nel costruttore, oppure inizializzati sulla dichiarazione.

```ts
class Libro {
  titolo: string;
  anno: number;

  constructor(titolo: string, anno: number) {
    this.titolo = titolo;
    this.anno = anno;
  }

  scheda(): string {
    return `${this.titolo}, ${this.anno}`;
  }
}
```

`this` è l'istanza. Dentro il costruttore state ancora costruendo quell'oggetto. Dopo `new Libro("Senilità", 1898)` i campi ci sono.

## Il punto esclamativo

Sulle entità del banco troverete `titolo!: string`. Il `!` dice al compilatore: qualcuno assegnerà questo campo prima che lo leggiate. Quel qualcuno è TypeORM, quando materializza la riga. Non è un valore di default e non crea la proprietà a runtime. Se leggete `titolo` su un oggetto appena fatto con `new`, prima del caricamento, il valore è `undefined`.

`private` e `readonly` valgono per il tipo. A runtime la proprietà resta raggiungibile. Non sono un posto dove nascondere un segreto.

## Metodi

Un metodo riceve `this` come l'istanza su cui lo chiamate. Se lo staccate e lo passate da solo, `this` si perde e la chiamata fallisce.

```ts
const libro = new Libro("Senilità", 1898);
libro.scheda();
const staccato = libro.scheda;
staccato();
```

`libro.scheda()` ha un `this`. `staccato()` no. Il giorno 4 i listener sono metodi dell'entità: TypeORM li chiama sull'istanza. Se scrivete una funzione che usa `this`, chiamatela come metodo.

:::ricorda
La classe descrive l'oggetto nel programma. Nella prossima lezione il decoratore annota quella classe. La tabella la crea comunque la migrazione.
:::

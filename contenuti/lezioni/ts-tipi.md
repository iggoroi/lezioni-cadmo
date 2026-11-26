---
id: ts-tipi
giorno: 0
ordine: 2
titolo: Tipi, unioni, valori assenti
minuti: 25
obiettivi:
  - Annotare un valore quando l'inferenza non basta
  - Scrivere un'unione di letterali per un codice chiuso
  - Distinguere un campo opzionale da un campo che può essere null
---

Se inizializzate una variabile, TypeScript il tipo lo deduce. `const anno = 1898` resta il letterale `1898` finché non lo allargate. L'annotazione serve quando il valore arriva da fuori, o quando volete un tipo più stretto di quello dedotto.

```ts
let condizione: 1 | 2 | 3 = 2;
```

`1 | 2 | 3` non è un `number` qualsiasi. `4` non ci entra. Nel banco la condizione di una copia è questo codice: 1 nuova, 2 usata, 3 da restaurare. Il `CHECK` di MySQL ripete lo stesso confine. Il tipo lo ferma in editor. Il `CHECK` lo ferma se qualcuno scrive SQL a mano.

## Campi

Per i dati che passano da una funzione all'altra si usa `type`. Le entità di TypeORM sono classi, non interfacce: il decoratore si attacca a una proprietà di classe. Le classi arrivano fra due lezioni.

```ts
type Copia = {
  inventario: string;
  condizione: 1 | 2 | 3;
};
```

`condizione?: 1 | 2 | 3` significa che la proprietà può mancare. `condizione: 1 | 2 | 3 | null` significa che la proprietà c'è, e il valore può essere `null`. `findOne` di TypeORM, quando non trova la riga, restituisce `null`.

## Readonly

`readonly` su una proprietà vieta la riassegnazione nel tipo. Non congela l'oggetto a runtime. Serve a non riassegnare per sbaglio un id già letto.

:::errore
Allargare `1 | 2 | 3` a `number` per far tacere il compilatore. La condizione 3 è un caso diverso da 1 e da 2. Se il tipo le tiene insieme, il filtro delle copie usabili se le dimentica.
:::

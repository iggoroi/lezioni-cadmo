---
id: ts-decoratori
giorno: 0
ordine: 5
titolo: Decoratori
minuti: 15
obiettivi:
  - Leggere la chiocciola come una funzione applicata al caricamento del modulo
  - Distinguere il tipo TypeScript dal type scritto nel decoratore
  - Sapere che il decoratore annota e non crea la tabella
---

Un decoratore è una funzione. La chiocciola la applica a una classe, a un metodo o a una proprietà mentre il file viene caricato. Non quando fate `new`. Non quando fate `save`. Non quando MySQL crea la tabella.

```ts
function Entity(opzioni: { name: string }) {
  return function (classe: Function) {
    // registra la classe con quel nome di tabella
  };
}

function Column(opzioni: { type: string }) {
  return function (prototipo: object, proprieta: string) {
    // registra: su questo prototipo, questa proprietà, queste opzioni
  };
}

@Entity({ name: "libro" })
export class Libro {
  @Column({ type: "text" })
  titolo!: string;
}
```

`@Column({ type: "text" })` chiama `Column` subito. Il valore che torna è la funzione vera: riceve il prototipo della classe e il nome `titolo`. `@Entity({ name: "libro" })` fa lo stesso sulla classe, e registra il nome della tabella.

Sul banco i decoratori sono quelli di TypeORM. La testa di `Libro` è questa:

```ts
@Entity({ name: "libro" })
export class Libro {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 300 })
  titolo!: string;

  @Column({ type: "decimal", precision: 8, scale: 2 })
  prezzo!: string;
}
```

Il file intero è `apps/server/src/entities/libro.ts`. `@PrimaryGeneratedColumn` registra la chiave. `@Column` registra la proprietà. `prezzo!: string` e `type: "decimal"` stanno insieme: il primo è il valore nel programma, il secondo è la colonna.

## Due flag

Nel `tsconfig` del server ci sono `experimentalDecorators` e `emitDecoratorMetadata`. Il secondo, con `reflect-metadata`, può emettere il tipo di design (`String`, `Number`). In aula la verifica compila con `transpileOnly`, e quel metadato può mancare. Dal giorno 1 il `type` nel decoratore si scrive a mano.

:::errore
`@Column() titolo!: string`, senza `type`. Sembra bastare, perché la proprietà è una stringa. Senza il metadato di design TypeORM non sa che colonna creare e risponde che il tipo non è definito.
:::

## Che cosa non fanno

Il decoratore non inserisce la riga e non altera MySQL. Con `synchronize` spento, la tabella nasce dalla migrazione. Se il file dell'entità non viene mai importato, la chiocciola non è partita e TypeORM quell'entità non la vede. La lista `entities` del DataSource è esplicita per questo.

`@Check` e `@Unique` sulla classe sono la stessa idea: annotano un vincolo. Il vincolo lo applica MySQL, se la migrazione lo ha creato. Il compilatore controlla solo che la chiamata sia scritta bene.

:::ricorda
La chiocciola gira al caricamento del modulo. Annota. Non salva e non migra.
:::

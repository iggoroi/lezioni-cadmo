---
id: g2-eredita
giorno: 2
ordine: 3
titolo: Ereditarietà su una tabella
minuti: 35
obiettivi:
  - Spiegare la single table inheritance e il discriminatore
  - Sapere che le colonne dei figli stanno tutte sulla stessa tabella
  - Non confondere questo meccanismo con gli alberi
---

Una vendita e un acquisto sono entrambi movimenti di denaro, con importo e descrizione, e poi divergono: la vendita riguarda una copia, l'acquisto un editore. Si può fare con due tabelle e molto SQL copiato, o con una tabella sola e una colonna che dice di che riga si tratta.

:::snippet apps/server/src/entities/movimento.ts eredita
:::

`tipo` è il discriminatore. `@ChildEntity("vendita")` non crea `vendita` come tabella: inserisce in `movimento` con `tipo = 'vendita'`. Le colonne `copia_id` e `editore_id` stanno sulla stessa tabella e sono nullable, perché una riga di acquisto non ha copia e una di vendita non ha editore.

`getRepository(Vendita).find()` aggiunge `WHERE tipo = 'vendita'`. `getRepository(Movimento).find()` le vede tutte.

## Che cosa non è

Non è un albero. L'albero (domani) è una riga che punta a una riga della stessa tabella, per dire "Noir sta sotto Giallo". Qui la gerarchia è fra classi, e nel database è piatta.

Non è la concrete table inheritance, in cui ogni classe figlia ha la sua tabella e la classe madre anche. TypeORM la supporta con uno schema diverso (`@TableInheritance` senza colonna discriminatore, più `@ChildEntity` che diventano tabelle). Non la usiamo: per due sottoclassi e poche colonne, una tabella sola si legge meglio. Il costo è lo spazio delle colonne vuote e l'impossibilità di un `NOT NULL` su `copia_id` solo per le vendite. Quel vincolo, se servisse, sarebbe un `CHECK (tipo <> 'vendita' OR copia_id IS NOT NULL)`.

:::errore
Cercare la tabella `vendita` in Adminer. Non c'è. C'è `movimento`, e la colonna `tipo`.
:::

:::attenzione
Salvare un `Movimento` nudo, senza passare da `Vendita` o `Acquisto`, vi obbliga a inventare un valore di `tipo` che non corrisponde a nessuna classe. Non fatelo. Si salva la sottoclasse.
:::

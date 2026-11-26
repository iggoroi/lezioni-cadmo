---
id: g3-alberi
giorno: 3
ordine: 3
titolo: Categorie ad albero
minuti: 40
obiettivi:
  - Usare closure-table con TreeRepository
  - Confrontare nested-set e materialized-path senza adottarli
  - Chiedere i discendenti senza scrivere la chiusura a mano
---

Narrativa contiene Romanzo, Giallo e Fantastico. Giallo contiene Noir. È un albero. La chiave esterna `genitore_id` basta per il padre. Non basta, da sola, per "tutti i discendenti di Narrativa" senza una query ricorsiva.

TypeORM ha tre strategie. Cadmo ne usa una.

:::snippet apps/server/src/entities/categoria.ts albero
:::

`@Tree("closure-table")` aggiunge una tabella `categoria_closure` con le coppie antenato-discendente, compresa la coppia di un nodo con se stesso, e una colonna `level` che TypeORM riempie in inserimento. Inserire, spostare e cancellare si fa col `TreeRepository`, non con un `save` generico: è lui che aggiorna la chiusura. La colonna `livello` sulla categoria, invece, non viene ricalcolata da sola in questa versione: va valorizzata quando create il nodo.

```ts
const albero = ds.getTreeRepository(Categoria);
const narrativa = await albero.save(albero.create({ nome: "Narrativa" }));
const giallo = await albero.save(albero.create({ nome: "Giallo", genitore: narrativa }));
const sotto = await albero.findDescendants(narrativa);
```

`findDescendants` include il nodo di partenza. `findTrees` restituisce la foresta già annidata, ed è quello che il banco manda alla pagina delle categorie.

## Le altre due, per sapere che esistono

**Nested set.** Ogni nodo ha un estremo sinistro e uno destro. I discendenti sono l'intervallo fra i due. Le letture sono economiche, gli spostamenti riscrivono mezza tabella. Va bene per un albero che si legge spesso e si modifica di rado.

:::snippet apps/server/src/esempi/alberi.ts nested-set
:::

**Materialized path.** Ogni nodo tiene il percorso (`1.4.9`). Le letture dei discendenti sono un `LIKE`. Il percorso va mantenuto a ogni spostamento.

:::snippet apps/server/src/esempi/alberi.ts materialized-path
:::

Queste due classi non sono nel DataSource. Metterne una seconda accanto a `Categoria` vorrebbe dire due alberi per lo stesso concetto. Il corso ne tiene uno, closure-table, perché la tabella di chiusura si guarda in Adminer e si capisce.

:::errore
Inserire una categoria con `getRepository(Categoria).save` e un `genitore` assegnato. Il padre può anche finire in `genitore_id`, ma la chiusura no. Poi `findDescendants` non la vede. Si passa dal TreeRepository.
:::

:::database
`SELECT * FROM categoria_closure ORDER BY id_ancestor, id_descendant`. Ogni nodo ha almeno la riga verso se stesso. Noir ha una riga verso Giallo e una verso Narrativa.
:::

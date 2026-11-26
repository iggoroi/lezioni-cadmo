---
id: g1-find
giorno: 1
ordine: 6
titolo: Find e repository
minuti: 30
obiettivi:
  - Leggere una find con where, relations, order e take
  - Sapere che cos'è un repository esteso
  - Non confondere il repository del DataSource con quello del manager
---

`find` è la forma corta. Va bene quando la condizione è una uguaglianza, un `ILike`, un `IsNull`, e quando le relazioni si possono nominare. Diventa scomoda appena serve un `OR` complesso, una sottoquery o un lock. Lì si passa al QueryBuilder, giorno 4.

Il catalogo del banco:

:::snippet apps/server/src/servizi/catalogo.ts find
:::

`relations: { categoria: true }` è una join (o una query in più, a seconda della strategia). `take: 40` non è un paginatore completo: manca lo `skip`, e su una join può tagliare righe in modo sorprendente. Per il banco, con pochi libri e un solo many-to-one, basta. Su un elenco grosso si pagina sul QueryBuilder, o si conta a parte.

`order` usa il nome della proprietà, non quello della colonna.

## Repository esteso

Si può aggiungere un metodo senza inventare una classe a parte. `extend` restituisce un repository con i vostri metodi, che dentro usano `this`:

:::snippet apps/server/src/servizi/catalogo.ts extend
:::

`inCatalogo` non filtra gli archiviati a mano: ci pensa `@DeleteDateColumn`, che aggiunge `archiviato_il IS NULL` alle find normali. Lo vediamo domani. Il metodo è nel sorgente perché è la forma da copiare; il banco, per la ricerca, usa la `find` qui sopra.

## EntityManager

`ds.manager` e `ds.getRepository(Libro)` condividono il pool, non una transazione. Dentro `ds.transaction(async (manager) => ...)`, ogni lettura e ogni scrittura passa da quel `manager`. Un `ds.getRepository()` chiamato lì in mezzo può non vedere le righe appena inserite e, peggio, può committare per conto suo.

:::ricorda
Tre livelli, dal più stretto al più largo: il manager della transazione, il repository di un'entità, il DataSource. In un blocco transazionale si usa solo il primo.
:::

Per oggi il laboratorio chiede il manager proprio per prendere questo gesto. Domani lo stesso gesto si applica a colonne che non sono solo testo e interi.

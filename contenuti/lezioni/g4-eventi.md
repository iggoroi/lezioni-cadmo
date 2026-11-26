---
id: g4-eventi
giorno: 4
ordine: 4
titolo: Listener e subscriber
minuti: 40
obiettivi:
  - Distinguere un listener sull'entità da un subscriber
  - Sapere quali modifiche vengono persistite e quali no
  - Non aspettarsi i listener da un update del QueryBuilder
---

I listener sono metodi dell'entità. I subscriber sono classi a parte, registrate nel DataSource, che ricevono l'evento e il manager.

Sul libro, i `Before*` sistemano l'oggetto prima che parta la scrittura. Un titolo viene tagliato, una nota di archivio viene messa se manca. Quelle modifiche entrano nell'INSERT o nell'UPDATE, perché avvengono prima.

Gli `After*` arrivano tardi per correggere la riga. Servono a effetti collaterali. Se in `AfterInsert` cambiate `this.diario`, il diario in memoria cambia e la tabella no, salvo un secondo `save` che non dovete fare lì (rischiate il giro). Nel banco gli `After*` scrivono solo nel diario in memoria del processo, per la dimostrazione.

:::snippet apps/server/src/entities/libro.ts ascoltatori
:::

`@AfterLoad` è il posto di un campo che non sta in tabella. Sul prestito, `scaduto` è vero se la data è passata e il rientro non c'è. Non è una colonna. Non chiedetegli di essere vero dentro una query: lì si scrive la condizione SQL.

## Il subscriber

L'audit non sta sul libro, perché dovrebbe ripetersi su prestito, cliente, prenotazione, movimento. Una classe ascolta quelle tabelle e inserisce una `Traccia`. Se ascoltasse tutto, l'insert della traccia riaccenderebbe il subscriber. La prima riga del metodo esce subito quando la tabella non è nell'elenco.

:::snippet apps/server/src/subscribers/audit.ts subscriber
:::

`@EventSubscriber()` non basta: la classe va nell'array `subscribers` del DataSource. I listener no, viaggiano con l'entità.

## Dove non partono

L'update silenzioso del titolo non chiama `@BeforeUpdate` e non allunga il diario. È il punto della dimostrazione sul banco. Un `softRemove` invece passa dai listener di soft delete e dal subscriber: sono due canali, e in audit vedrete sia l'update sia il soft-remove, perché TypeORM sotto aggiorna la colonna e poi emette l'evento specifico. Non è un doppione vostro. È il ciclo di vita.

:::ricorda
Before, se deve cambiare la riga. After, se deve avvisare qualcun altro. Subscriber, se l'avviso riguarda tante entità e ha bisogno del manager. QueryBuilder, se volete saltare tutto questo e lo sapete.
:::

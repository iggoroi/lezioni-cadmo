---
id: g3-laboratorio
giorno: 3
ordine: 4
titolo: Laboratorio, autori e scaffali
minuti: 45
esercizio: g3-relazioni
obiettivi:
  - Salvare un libro agganciato a editore e categoria già esistenti
  - Aggiungere contributi con un ruolo
  - Elencare i discendenti di una categoria senza il nodo di partenza
---

Il modello è già scritto in `laboratorio/supporto/relazioni.ts`. Non è il banco: è un catalogo piccolo, fatto per questo esercizio, con le quattro relazioni e l'albero. Le funzioni stanno in `laboratorio/esercizi/g3-relazioni.ts`. La verifica sincronizza quel modello su un database vuoto, semina Narrativa, Giallo, Noir, un editore e due autori, e chiama le vostre funzioni.

## Contratto

`salvaLibro` riceve gli id di editore e categoria, non gli oggetti. Restituisce l'id del libro.

`aggiungiContributo(manager, libroId, autoreId, ruolo)` scrive una riga ponte. Il ruolo è `scritto`, `curato` o `tradotto`.

`nomiAutori` restituisce i nomi in ordine alfabetico italiano.

`nomiDiscendenti` restituisce i nomi dei discendenti, senza il nodo da cui partite, in ordine alfabetico. Da Narrativa la verifica si aspetta Giallo e Noir, non la parola Narrativa.

:::attenzione
`findDescendants` include il punto di partenza. Se restituite la lista così com'è, il test fallisce sull'ultima funzione anche se le altre sono a posto.
:::

:::esercizio
id: g3-relazioni

Aprite il modello, poi le funzioni. La verifica non guarda se avete riscritto i decoratori: guarda se il libro, i ruoli e l'albero tornano.
:::

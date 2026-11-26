---
id: ts-laboratorio
giorno: 0
ordine: 6
titolo: Laboratorio, la scheda
minuti: 25
esercizio: ts-scheda
obiettivi:
  - Descrivere una scheda con type, unione e array
  - Filtrare e ordinare senza allargare la condizione a number
  - Rifiutare un prezzo mal formato con un errore
---

Il file è `laboratorio/esercizi/ts-scheda.ts`. La verifica carica quel modulo e chiama le funzioni. Non crea un database e non tocca il catalogo.

## Contratto

`etichetta(scheda)` restituisce `"Senilità, 1898"` per un titolo `Senilità` e un anno `1898`. Titolo, virgola, spazio, anno.

`copieUsabili(scheda)` restituisce gli inventari la cui condizione è `1` o `2`, in ordine alfabetico. La condizione `3` resta fuori.

`primaUsabile(scheda)` restituisce il primo di quegli inventari. Se non ce n'è nessuno, `null`.

`prezzoNumero(prezzo)` accetta solo cifre, un punto e due decimali, come `"12.50"`, e restituisce il numero. `"12,50"` e la stringa vuota devono lanciare un errore. Non restituite `NaN`.

I tipi `Scheda` e `Copia` sono già nel file. La condizione è `1 | 2 | 3`.

:::attenzione
Il file di partenza lancia `Da completare`. Il primo clic deve fallire. Se la verifica passa subito, state eseguendo un altro file.
:::

:::esercizio
id: ts-scheda

Completate `laboratorio/esercizi/ts-scheda.ts` e lanciate la verifica.
:::

---
id: ts-funzioni
giorno: 0
ordine: 3
titolo: Funzioni, async, unknown
minuti: 25
obiettivi:
  - Leggere il tipo di ritorno, Promise compresa
  - Restringere unknown prima di usarlo
  - Far fallire un valore con throw, senza ingoiarlo
---

Una funzione promette i parametri e il ritorno. Se il ritorno è `string`, il chiamante riceve una stringa. Se è `Promise<string>`, riceve una promessa: il testo arriva dopo `await`.

```ts
async function leggi(): Promise<string> {
  return "Senilità";
}
```

Senza `await`, `leggi()` non è `"Senilità"`. È un oggetto Promise. Sommarlo, stamparlo, passarlo a un'entità: il tipo, con `strict`, non ve lo lascia fare.

## Restringere

`unknown` non ha proprietà. Prima si guarda che cosa è, poi si usa.

```ts
function testo(valore: unknown): string {
  if (typeof valore === "string") return valore;
  throw new Error("Attesa una stringa");
}
```

`typeof`, un confronto con `null`, un `instanceof Error`: sono restrizioni. Dopo il `if`, in quel ramo, il tipo è più stretto.

## Rifiutare un prezzo

Il formato del banco è due decimali e il punto. La virgola non è un decimal del driver.

```ts
function prezzoNumero(prezzo: string): number {
  if (!/^\d+\.\d{2}$/.test(prezzo)) {
    throw new Error("Prezzo non valido");
  }
  return Number(prezzo);
}
```

`"12.50"` diventa `12.5`. `"12,50"` e `""` escono con un errore. Non restituite `NaN`: chi chiama deve poter distinguere un prezzo da un rifiuto.

:::errore
Catturare l'errore dentro la funzione e restituire `0`, o `"Da completare"`. Lo zero sembra un prezzo. La frase `Da completare` la verifica la riconosce e si ferma: è il segnale del file ancora vuoto, non un risultato.
:::

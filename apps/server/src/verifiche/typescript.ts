type Modulo = Record<string, unknown>;
type Copia = { inventario: string; condizione: number };
type Scheda = { titolo: string; anno: number; prezzo: string; copie: Copia[] };
type Chiamata<T> = { ok: true; valore: T } | { ok: false; messaggio: string };

const SCHEDA: Scheda = {
  titolo: "Senilità",
  anno: 1898,
  prezzo: "12.00",
  copie: [
    { inventario: "B-1", condizione: 1 },
    { inventario: "C-9", condizione: 3 },
    { inventario: "A-1", condizione: 2 },
  ],
};

export async function controllaScheda(modulo: Modulo): Promise<string[]> {
  const etichetta = await chiama<string>(modulo, "etichetta", [SCHEDA]);
  if (!etichetta.ok) return [etichetta.messaggio];
  if (etichetta.valore !== "Senilità, 1898") {
    return ['etichetta deve restituire "Senilità, 1898".'];
  }

  const copie = await chiama<string[]>(modulo, "copieUsabili", [SCHEDA]);
  if (!copie.ok) return [copie.messaggio];
  if (JSON.stringify(copie.valore) !== JSON.stringify(["A-1", "B-1"])) {
    return ["copieUsabili tiene le condizioni 1 e 2, in ordine di inventario. Atteso A-1, B-1."];
  }

  const prima = await chiama<string | null>(modulo, "primaUsabile", [SCHEDA]);
  if (!prima.ok) return [prima.messaggio];
  if (prima.valore !== "A-1") return ["primaUsabile deve restituire A-1."];

  const vuota: Scheda = {
    titolo: "Vuoto",
    anno: 1950,
    prezzo: "1.00",
    copie: [{ inventario: "Z-1", condizione: 3 }],
  };
  const nessuna = await chiama<string | null>(modulo, "primaUsabile", [vuota]);
  if (!nessuna.ok) return [nessuna.messaggio];
  if (nessuna.valore !== null) {
    return ["Se ogni copia è da restaurare, primaUsabile restituisce null."];
  }

  const prezzo = await chiama<number>(modulo, "prezzoNumero", ["12.50"]);
  if (!prezzo.ok) return [prezzo.messaggio];
  if (prezzo.valore !== 12.5) return ['prezzoNumero("12.50") deve restituire 12.5.'];

  const virgola = await chiama<number>(modulo, "prezzoNumero", ["12,50"]);
  if (virgola.ok) return ["Un prezzo con la virgola va rifiutato."];
  if (/da completare/i.test(virgola.messaggio)) return [virgola.messaggio];

  const vuoto = await chiama<number>(modulo, "prezzoNumero", [""]);
  if (vuoto.ok) return ["Un prezzo vuoto va rifiutato."];
  if (/da completare/i.test(vuoto.messaggio)) return [vuoto.messaggio];

  return [];
}

async function chiama<T>(modulo: Modulo, nome: string, argomenti: unknown[]): Promise<Chiamata<T>> {
  const fn = modulo[nome];
  if (typeof fn !== "function") return { ok: false, messaggio: `Manca la funzione ${nome}.` };
  try {
    return { ok: true, valore: (await (fn as (...args: unknown[]) => unknown)(...argomenti)) as T };
  } catch (errore) {
    if (errore instanceof Error && /da completare/i.test(errore.message)) {
      return { ok: false, messaggio: `La funzione ${nome} è ancora da completare.` };
    }
    const messaggio = errore instanceof Error ? errore.message : String(errore);
    return { ok: false, messaggio };
  }
}

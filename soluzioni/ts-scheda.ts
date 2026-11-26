export type Copia = {
  inventario: string;
  condizione: 1 | 2 | 3;
};

export type Scheda = {
  titolo: string;
  anno: number;
  prezzo: string;
  copie: Copia[];
};

export function etichetta(scheda: Scheda): string {
  return `${scheda.titolo}, ${scheda.anno}`;
}

export function copieUsabili(scheda: Scheda): string[] {
  return scheda.copie
    .filter((copia) => copia.condizione === 1 || copia.condizione === 2)
    .map((copia) => copia.inventario)
    .sort((a, b) => a.localeCompare(b));
}

export function primaUsabile(scheda: Scheda): string | null {
  return copieUsabili(scheda)[0] ?? null;
}

export function prezzoNumero(prezzo: string): number {
  if (!/^\d+\.\d{2}$/.test(prezzo)) throw new Error("Prezzo non valido");
  return Number(prezzo);
}

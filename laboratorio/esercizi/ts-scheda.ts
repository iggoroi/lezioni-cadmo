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

export function etichetta(_scheda: Scheda): string {
  throw new Error("Da completare");
}

export function copieUsabili(_scheda: Scheda): string[] {
  throw new Error("Da completare");
}

export function primaUsabile(_scheda: Scheda): string | null {
  throw new Error("Da completare");
}

export function prezzoNumero(_prezzo: string): number {
  throw new Error("Da completare");
}

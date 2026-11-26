export type Inline =
  | { tipo: "testo"; testo: string }
  | { tipo: "forte"; testo: string }
  | { tipo: "codice"; testo: string }
  | { tipo: "link"; testo: string; href: string };

export type Blocco =
  | { tipo: "titolo"; livello: 2 | 3; testo: string }
  | { tipo: "paragrafo"; inline: Inline[] }
  | { tipo: "elenco"; voci: Inline[][] }
  | {
      tipo: "richiamo";
      variante: "attenzione" | "errore" | "database" | "ricorda";
      paragrafi: Inline[][];
    }
  | { tipo: "codice"; linguaggio: string; codice: string }
  | { tipo: "snippet"; file: string; id: string; codice: string }
  | { tipo: "esercizio"; id: string; paragrafi: Inline[][] };

export type Lezione = {
  id: string;
  giorno: number;
  ordine: number;
  titolo: string;
  minuti: number;
  esercizio: string | null;
  obiettivi: string[];
  blocchi: Blocco[];
};

export type VoceScaletta = {
  giorno: number;
  minuti: number;
  titolo: string;
  lezione: string | null;
  tipo: "lezione" | "pausa" | "ripasso";
};

export type VoceMappa = { nome: string; lezione: string; riga: string };

export type Domanda = {
  id: string;
  testo: string;
  scelte: string[];
  giusta: number;
};

export type NodoSchema = {
  id: string;
  titolo: string;
  giorno: number;
  x: number;
  y: number;
  nota: string;
};

export type ArcoSchema = {
  da: string;
  a: string;
  giorno: number;
  etichetta: string;
};

export type Corso = {
  lezioni: Lezione[];
  scaletta: VoceScaletta[];
  mappa: VoceMappa[];
  ripasso: Record<string, Domanda[]>;
  schema: { nodi: NodoSchema[]; archi: ArcoSchema[] };
};

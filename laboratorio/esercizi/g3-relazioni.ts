import { EntityManager } from "typeorm";

export async function salvaLibro(
  _manager: EntityManager,
  _dati: {
    titolo: string;
    isbn: string;
    anno: number;
    prezzo: string;
    editoreId: number;
    categoriaId: number;
  },
): Promise<number> {
  throw new Error("Da completare");
}

export async function aggiungiContributo(
  _manager: EntityManager,
  _libroId: number,
  _autoreId: number,
  _ruolo: "scritto" | "curato" | "tradotto",
): Promise<void> {
  throw new Error("Da completare");
}

export async function nomiAutori(
  _manager: EntityManager,
  _libroId: number,
): Promise<string[]> {
  throw new Error("Da completare");
}

export async function nomiDiscendenti(
  _manager: EntityManager,
  _categoriaId: number,
): Promise<string[]> {
  throw new Error("Da completare");
}

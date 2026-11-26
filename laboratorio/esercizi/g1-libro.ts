import {
  Column,
  Entity,
  EntityManager,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({ name: "libro" })
export class Libro {
  @PrimaryGeneratedColumn()
  id!: number;

  // Colonne richieste: titolo (text), isbn (varchar, univoco), anno (int).
}

export async function creaLibro(
  _manager: EntityManager,
  _dati: { titolo: string; isbn: string; anno: number },
): Promise<number> {
  throw new Error("Da completare");
}

export async function trovaPerIsbn(
  _manager: EntityManager,
  _isbn: string,
): Promise<{ titolo: string; anno: number } | null> {
  throw new Error("Da completare");
}

export async function elencaTitoli(_manager: EntityManager): Promise<string[]> {
  throw new Error("Da completare");
}

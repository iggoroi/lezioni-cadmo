import { Column } from "typeorm";

// @snippet embedded inizio
/** Valore senza tabella: le colonne finiscono sull'entità che lo incorpora. */
export class Indirizzo {
  @Column({ type: "text" })
  via!: string;

  @Column({ type: "text" })
  citta!: string;

  @Column({ type: "text" })
  cap!: string;
}
// @snippet embedded fine

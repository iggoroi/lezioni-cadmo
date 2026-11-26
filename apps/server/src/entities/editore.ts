import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Indirizzo } from "./indirizzo";
import { maiuscolo } from "./transformer";
import type { Libro } from "./libro";

@Entity({ name: "editore" })
@Unique("ux_editore_sigla", ["sigla"])
export class Editore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 160 })
  nome!: string;

  @Column({ type: "varchar", length: 16, transformer: maiuscolo })
  sigla!: string;

  // @snippet editore-indirizzo inizio
  @Column(() => Indirizzo, { prefix: "indirizzo" })
  indirizzo!: Indirizzo;
  // @snippet editore-indirizzo fine

  @CreateDateColumn({ type: "datetime", name: "creato_il" })
  creatoIl!: Date;

  @UpdateDateColumn({ type: "datetime", name: "aggiornato_il" })
  aggiornatoIl!: Date;

  @OneToMany("Libro", "editore")
  libri!: Libro[];
}

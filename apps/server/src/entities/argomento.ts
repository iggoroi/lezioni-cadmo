import {
  Column,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { Libro } from "./libro";

@Entity({ name: "argomento" })
export class Argomento {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 80, unique: true })
  nome!: string;

  @ManyToMany("Libro", "argomenti")
  libri!: Libro[];
}

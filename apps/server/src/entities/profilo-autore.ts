import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Autore } from "./autore";

// @snippet uno-a-uno inizio
@Entity({ name: "profilo_autore" })
export class ProfiloAutore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  biografia!: string;

  @Column({ type: "int", name: "anno_nascita", nullable: true })
  annoNascita!: number | null;

  @OneToOne(() => Autore, (autore) => autore.profilo, { onDelete: "CASCADE" })
  @JoinColumn({ name: "autore_id" })
  autore!: Autore;
}
// @snippet uno-a-uno fine

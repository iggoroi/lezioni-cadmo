import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { LibroAutore } from "./libro-autore";
import type { ProfiloAutore } from "./profilo-autore";

@Entity({ name: "autore" })
export class Autore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @CreateDateColumn({ type: "datetime", name: "creato_il" })
  creatoIl!: Date;

  @OneToOne("ProfiloAutore", "autore", { cascade: true })
  profilo!: ProfiloAutore;

  @OneToMany("LibroAutore", "autore")
  contributi!: LibroAutore[];
}

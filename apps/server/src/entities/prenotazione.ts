import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Cliente } from "./cliente";
import { Copia } from "./copia";

@Entity({ name: "prenotazione" })
export class Prenotazione {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Copia, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: "copia_id" })
  copia!: Copia;

  @ManyToOne(() => Cliente, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: "cliente_id" })
  cliente!: Cliente;

  @CreateDateColumn({ type: "datetime", name: "creata_il" })
  creataIl!: Date;

  @Column({ type: "datetime", name: "soddisfatta_il", nullable: true })
  soddisfattaIl!: Date | null;

  @Column({ type: "datetime", name: "annullata_il", nullable: true })
  annullataIl!: Date | null;
}

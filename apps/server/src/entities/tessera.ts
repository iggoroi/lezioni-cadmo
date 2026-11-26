import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Cliente } from "./cliente";

@Entity({ name: "tessera" })
export class Tessera {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 40, unique: true })
  codice!: string;

  @Column({ type: "boolean", default: true })
  attiva!: boolean;

  @CreateDateColumn({ type: "datetime", name: "emessa_il" })
  emessaIl!: Date;

  @OneToOne(() => Cliente, (cliente) => cliente.tessera, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "cliente_id" })
  cliente!: Cliente;
}

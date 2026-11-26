import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { Tessera } from "./tessera";

@Entity({ name: "cliente" })
export class Cliente {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @Column({ type: "varchar", length: 160, unique: true })
  email!: string;

  @CreateDateColumn({ type: "datetime", name: "creato_il" })
  creatoIl!: Date;

  @OneToOne("Tessera", "cliente", { cascade: true })
  tessera!: Tessera;
}

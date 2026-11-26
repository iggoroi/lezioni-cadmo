import {
  ChildEntity,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  TableInheritance,
} from "typeorm";
import { Copia } from "./copia";
import { Editore } from "./editore";

// @snippet eredita inizio
@Entity({ name: "movimento" })
@TableInheritance({ column: { type: "varchar", name: "tipo", length: 16 } })
export class Movimento {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  importo!: string;

  @Column({ type: "text", default: "" })
  descrizione!: string;

  @CreateDateColumn({ type: "datetime", name: "creato_il" })
  creatoIl!: Date;
}

@ChildEntity("vendita")
export class Vendita extends Movimento {
  @ManyToOne(() => Copia, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "copia_id" })
  copia!: Copia | null;
}

@ChildEntity("acquisto")
export class Acquisto extends Movimento {
  @ManyToOne(() => Editore, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "editore_id" })
  editore!: Editore | null;
}
// @snippet eredita fine

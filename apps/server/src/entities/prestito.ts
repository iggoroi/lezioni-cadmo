import {
  AfterInsert,
  AfterLoad,
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Cliente } from "./cliente";
import { Copia } from "./copia";
import { segna } from "./diario";

// @snippet prestito inizio
@Entity({ name: "prestito" })
export class Prestito {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int", unique: true })
  protocollo!: number;

  @ManyToOne(() => Copia, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "copia_id" })
  copia!: Copia;

  @ManyToOne(() => Cliente, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "cliente_id" })
  cliente!: Cliente;

  @Column({ type: "datetime", name: "iniziato_il" })
  iniziatoIl!: Date;

  @Column({ type: "datetime", name: "scadenza_il" })
  scadenzaIl!: Date;

  @Column({ type: "datetime", name: "rientrato_il", nullable: true })
  rientratoIl!: Date | null;

  @Column({ type: "text", default: "" })
  note!: string;

  scaduto = false;

  @BeforeInsert()
  prepara(): void {
    if (!this.iniziatoIl) this.iniziatoIl = new Date();
    if (!this.scadenzaIl) {
      const scadenza = new Date(this.iniziatoIl);
      scadenza.setDate(scadenza.getDate() + 30);
      this.scadenzaIl = scadenza;
    }
    segna("BeforeInsert prestito");
  }

  @AfterInsert()
  dopo(): void {
    segna("AfterInsert prestito");
  }

  @BeforeUpdate()
  primaUpdate(): void {
    this.note = this.note.trim();
    segna("BeforeUpdate prestito");
  }

  @AfterLoad()
  calcolaScaduto(): void {
    this.scaduto = this.rientratoIl == null && this.scadenzaIl < new Date();
  }
}
// @snippet prestito fine

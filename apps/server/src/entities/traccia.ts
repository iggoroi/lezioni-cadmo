import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({ name: "traccia" })
export class Traccia {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  entita!: string;

  @Column({ type: "text", name: "entita_id" })
  entitaId!: string;

  @Column({ type: "text" })
  azione!: string;

  @Column({ type: "json", default: {} })
  dettaglio!: Record<string, unknown>;

  @CreateDateColumn({ type: "datetime" })
  quando!: Date;
}

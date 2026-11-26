import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Libro } from "./libro";

@Entity({ name: "copia" })
export class Copia {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: "varchar",
    length: 40,
    unique: true,
    comment: "Codice a barre della copia, non l'ISBN",
  })
  inventario!: string;

  @Column({ type: "text" })
  scaffale!: string;

  /** 1 nuova, 2 usata, 3 da restaurare. Nasce nullable, la migrazione la chiude. */
  @Column({ type: "int" })
  condizione!: number;

  @ManyToOne(() => Libro, (libro) => libro.copie, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "libro_id" })
  libro!: Libro;
}

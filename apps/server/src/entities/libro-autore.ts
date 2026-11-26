import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  Unique,
} from "typeorm";
import { Autore } from "./autore";
import { Libro } from "./libro";

export enum RuoloAutore {
  Scritto = "scritto",
  Curato = "curato",
  Tradotto = "tradotto",
}

// @snippet ponte inizio
/** Many-to-many con un dato in più: il ruolo non sta su una JoinTable anonima. */
@Entity({ name: "libro_autore" })
@Unique("ux_libro_autore", ["libro", "autore"])
export class LibroAutore {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Libro, (libro) => libro.contributi, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "libro_id" })
  libro!: Libro;

  @ManyToOne(() => Autore, (autore) => autore.contributi, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "autore_id" })
  autore!: Autore;

  @RelationId((riga: LibroAutore) => riga.libro)
  libroId!: number;

  @RelationId((riga: LibroAutore) => riga.autore)
  autoreId!: number;

  @Column({ type: "enum", enum: RuoloAutore, enumName: "ruolo_autore" })
  ruolo!: RuoloAutore;
}
// @snippet ponte fine

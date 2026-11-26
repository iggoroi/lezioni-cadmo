import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  Tree,
  TreeChildren,
  TreeLevelColumn,
  TreeParent,
} from "typeorm";

export enum Ruolo {
  Scritto = "scritto",
  Curato = "curato",
  Tradotto = "tradotto",
}

@Entity({ name: "categoria" })
@Tree("closure-table")
export class Categoria {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @TreeParent()
  genitore!: Categoria | null;

  @TreeChildren()
  figli!: Categoria[];

  @TreeLevelColumn()
  livello!: number;
}

@Entity({ name: "editore" })
export class Editore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @OneToMany(() => Libro, (libro) => libro.editore)
  libri!: Libro[];
}

@Entity({ name: "autore" })
export class Autore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @OneToOne(() => ProfiloAutore, (profilo) => profilo.autore, { cascade: true })
  profilo!: { biografia: string; autore: Autore };

  @OneToMany(() => LibroAutore, (riga) => riga.autore)
  contributi!: LibroAutore[];
}

@Entity({ name: "profilo_autore" })
export class ProfiloAutore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  biografia!: string;

  @OneToOne(() => Autore, (autore) => autore.profilo, { onDelete: "CASCADE" })
  @JoinColumn({ name: "autore_id" })
  autore!: Autore;
}

@Entity({ name: "libro" })
export class Libro {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  titolo!: string;

  @Column({ type: "varchar", length: 32, unique: true })
  isbn!: string;

  @Column({ type: "int" })
  anno!: number;

  @Column({ type: "decimal", precision: 8, scale: 2 })
  prezzo!: string;

  @ManyToOne(() => Editore, (editore) => editore.libri, { nullable: false })
  @JoinColumn({ name: "editore_id" })
  editore!: Editore;

  @ManyToOne(() => Categoria, { nullable: false })
  @JoinColumn({ name: "categoria_id" })
  categoria!: Categoria;

  @OneToMany(() => LibroAutore, (riga) => riga.libro, { cascade: ["insert"] })
  contributi!: LibroAutore[];
}

@Entity({ name: "libro_autore" })
@Unique("ux_libro_autore_lab", ["libro", "autore"])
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

  @Column({ type: "enum", enum: Ruolo, enumName: "ruolo_lab" })
  ruolo!: Ruolo;
}

export const entita = [
  Categoria,
  Editore,
  Autore,
  ProfiloAutore,
  Libro,
  LibroAutore,
];

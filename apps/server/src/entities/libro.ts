import {
  AfterInsert,
  AfterLoad,
  AfterRecover,
  AfterRemove,
  AfterSoftRemove,
  AfterUpdate,
  BeforeInsert,
  BeforeRecover,
  BeforeRemove,
  BeforeSoftRemove,
  BeforeUpdate,
  Check,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  Unique,
  UpdateDateColumn,
  VersionColumn,
  VirtualColumn,
} from "typeorm";
import { Argomento } from "./argomento";
import { Categoria } from "./categoria";
import { segna } from "./diario";
import { Editore } from "./editore";
import { LibroAutore } from "./libro-autore";
import type { Copia } from "./copia";

// @snippet classe inizio
@Entity({ name: "libro" })
@Unique("ux_libro_isbn", ["isbn"])
@Check("ck_libro_anno", "`anno` >= 1450 AND `anno` <= 2100")
@Index("ix_libro_titolo", ["titolo"])
export class Libro {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 300 })
  titolo!: string;

  @Column({ type: "varchar", length: 32 })
  isbn!: string;

  @Column({ type: "int" })
  anno!: number;

  @Column({ type: "decimal", precision: 8, scale: 2 })
  prezzo!: string;

  @Column({ type: "json", default: {} })
  scheda!: { pagine?: number; lingua?: string };

  /** Non entra nel SELECT abituale: si chiede solo sulla scheda. */
  @Column({ type: "text", default: "", select: false })
  diario!: string;

  @Column({ type: "text", name: "nota_archivio", nullable: true })
  notaArchivio!: string | null;

  @VersionColumn()
  version!: number;

  @CreateDateColumn({ type: "datetime", name: "creato_il" })
  creatoIl!: Date;

  @UpdateDateColumn({ type: "datetime", name: "aggiornato_il" })
  aggiornatoIl!: Date;

  @DeleteDateColumn({
    type: "datetime",
    name: "archiviato_il",
    nullable: true,
  })
  archiviatoIl!: Date | null;
  // @snippet classe fine

  // @snippet virtuale inizio
  @VirtualColumn({
    type: "int",
    query: (alias) =>
      `SELECT CAST(COUNT(*) AS SIGNED) FROM copia WHERE copia.libro_id = ${alias}.id`,
  })
  numeroCopie!: number;
  // @snippet virtuale fine

  antico = false;

  // @snippet relazioni inizio
  @ManyToOne(() => Editore, (editore) => editore.libri, {
    eager: true,
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "editore_id" })
  editore!: Editore;

  @RelationId((libro: Libro) => libro.editore)
  editoreId!: number;

  @ManyToOne(() => Categoria, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "categoria_id" })
  categoria!: Categoria;

  @RelationId((libro: Libro) => libro.categoria)
  categoriaId!: number;

  @OneToMany(() => LibroAutore, (riga) => riga.libro, {
    cascade: ["insert"],
    orphanedRowAction: "delete",
  })
  contributi!: LibroAutore[];
  // @snippet relazioni fine

  // @snippet argomenti inizio
  @ManyToMany(() => Argomento, (argomento) => argomento.libri)
  @JoinTable({
    name: "libro_argomento",
    joinColumn: { name: "libro_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "argomento_id", referencedColumnName: "id" },
  })
  argomenti!: Argomento[];
  // @snippet argomenti fine

  @OneToMany("Copia", "libro")
  copie!: Copia[];

  // @snippet ascoltatori inizio
  private accoda(evento: string): void {
    // select: false lascia diario undefined. Assegnarlo qui riscriverebbe la colonna.
    if (this.diario == null) {
      segna(`${evento} libro ${this.isbn ?? ""}`);
      return;
    }
    this.diario = this.diario ? `${this.diario}\n${evento}` : evento;
    segna(`${evento} libro ${this.isbn ?? ""}`);
  }

  @BeforeInsert()
  primaDiInserire(): void {
    this.titolo = this.titolo.trim();
    if (this.diario == null) this.diario = "";
    this.accoda("BeforeInsert");
  }

  @AfterInsert()
  dopoInserimento(): void {
    segna(`AfterInsert libro ${this.isbn}`);
  }

  @BeforeUpdate()
  primaDiAggiornare(): void {
    this.titolo = this.titolo.trim();
    this.accoda("BeforeUpdate");
  }

  @AfterUpdate()
  dopoAggiornamento(): void {
    segna(`AfterUpdate libro ${this.isbn}`);
  }

  @BeforeRemove()
  primaDiRimuovere(): void {
    segna(`BeforeRemove libro ${this.isbn}`);
  }

  @AfterRemove()
  dopoRimozione(): void {
    segna(`AfterRemove libro ${this.isbn}`);
  }

  @BeforeSoftRemove()
  primaDiArchiviare(): void {
    if (!this.notaArchivio) this.notaArchivio = "Ritirato dal catalogo";
    this.accoda("BeforeSoftRemove");
  }

  @AfterSoftRemove()
  dopoArchiviazione(): void {
    segna(`AfterSoftRemove libro ${this.isbn}`);
  }

  @BeforeRecover()
  primaDelRipristino(): void {
    this.notaArchivio = null;
    this.accoda("BeforeRecover");
  }

  @AfterRecover()
  dopoIlRipristino(): void {
    segna(`AfterRecover libro ${this.isbn}`);
  }

  @AfterLoad()
  dopoIlCaricamento(): void {
    this.antico = this.anno < 1900;
  }
  // @snippet ascoltatori fine
}

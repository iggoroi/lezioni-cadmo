import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";

@Entity({ name: "corso_studente" })
export class CorsoStudente {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @Column({ type: "varchar", length: 80, unique: true })
  token!: string;

  @CreateDateColumn({ type: "datetime", name: "creato_il" })
  creatoIl!: Date;
}

@Entity({ name: "corso_progresso" })
@Unique("ux_corso_progresso", ["studente", "lezioneId"])
export class CorsoProgresso {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => CorsoStudente, { onDelete: "CASCADE" })
  @JoinColumn({ name: "studente_id" })
  studente!: CorsoStudente;

  @Column({ type: "varchar", length: 80, name: "lezione_id" })
  lezioneId!: string;

  @Column({ type: "varchar", length: 16 })
  stato!: "letta" | "superata";

  @UpdateDateColumn({ type: "datetime", name: "aggiornato_il" })
  aggiornatoIl!: Date;
}

@Entity({ name: "corso_consegna" })
export class CorsoConsegna {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => CorsoStudente, { onDelete: "CASCADE" })
  @JoinColumn({ name: "studente_id" })
  studente!: CorsoStudente;

  @Column({ type: "text", name: "esercizio_id" })
  esercizioId!: string;

  @Column({ type: "text" })
  esito!: "superata" | "fallita";

  @Column({ type: "text" })
  output!: string;

  @Column({ type: "int" })
  tentativo!: number;

  @CreateDateColumn({ type: "datetime" })
  quando!: Date;
}

@Entity({ name: "corso_ripasso" })
@Unique("ux_corso_ripasso", ["studente", "giorno"])
export class CorsoRipasso {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => CorsoStudente, { onDelete: "CASCADE" })
  @JoinColumn({ name: "studente_id" })
  studente!: CorsoStudente;

  @Column({ type: "int" })
  giorno!: number;

  @Column({ type: "json" })
  risposte!: Record<string, number>;

  @Column({ type: "int" })
  punteggio!: number;

  @Column({ type: "int" })
  su!: number;

  @CreateDateColumn({ type: "datetime" })
  quando!: Date;
}

@Entity({ name: "corso_aula" })
export class CorsoAula {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text", name: "nome_studente" })
  nomeStudente!: string;

  @Column({ type: "text", name: "lezione_id" })
  lezioneId!: string;

  @Column({ type: "text", name: "esercizio_id", nullable: true })
  esercizioId!: string | null;

  @Column({ type: "text" })
  esito!: string;

  @Column({ type: "text", default: "" })
  output!: string;

  @CreateDateColumn({ type: "datetime" })
  quando!: Date;
}

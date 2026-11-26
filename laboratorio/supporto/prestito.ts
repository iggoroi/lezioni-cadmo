import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({ name: "copia" })
export class Copia {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 40, unique: true })
  inventario!: string;

  @OneToMany(() => Prestito, (prestito) => prestito.copia)
  prestiti!: Prestito[];
}

@Entity({ name: "cliente" })
export class Cliente {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;
}

@Entity({ name: "prestito" })
export class Prestito {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Copia, (copia) => copia.prestiti, { nullable: false })
  @JoinColumn({ name: "copia_id" })
  copia!: Copia;

  @ManyToOne(() => Cliente, { nullable: false })
  @JoinColumn({ name: "cliente_id" })
  cliente!: Cliente;

  @Column({ type: "datetime", name: "rientrato_il", nullable: true })
  rientratoIl!: Date | null;
}

@Entity({ name: "traccia" })
export class Traccia {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  azione!: string;

  @Column({ type: "int", name: "copia_id" })
  copiaId!: number;
}

export const entita = [Copia, Cliente, Prestito, Traccia];

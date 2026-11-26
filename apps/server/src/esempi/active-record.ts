import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

// @snippet active-record inizio
@Entity({ name: "esempio_nota", synchronize: false })
export class Nota extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  testo!: string;
}

// await Nota.save({ testo: "si scrive sull'oggetto" })
// const note = await Nota.find()
// @snippet active-record fine

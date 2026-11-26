import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Tree,
  TreeChildren,
  TreeLevelColumn,
  TreeParent,
} from "typeorm";

// @snippet albero inizio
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
// @snippet albero fine

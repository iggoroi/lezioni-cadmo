import { Column, Entity, PrimaryGeneratedColumn, Tree, TreeChildren, TreeParent } from "typeorm";

// @snippet nested-set inizio
@Entity({ name: "esempio_nested", synchronize: false })
@Tree("nested-set")
export class NodoNested {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @TreeParent()
  genitore!: NodoNested | null;

  @TreeChildren()
  figli!: NodoNested[];
}
// @snippet nested-set fine

// @snippet materialized-path inizio
@Entity({ name: "esempio_path", synchronize: false })
@Tree("materialized-path")
export class NodoPath {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  nome!: string;

  @TreeParent()
  genitore!: NodoPath | null;

  @TreeChildren()
  figli!: NodoPath[];
}
// @snippet materialized-path fine

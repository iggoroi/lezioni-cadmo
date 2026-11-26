import { Column, Entity, PrimaryColumn, ViewColumn, ViewEntity } from "typeorm";

// @snippet viste inizio
@ViewEntity({
  name: "copie_disponibili",
  expression: `
    SELECT c.id AS copia_id,
           c.inventario,
           c.condizione,
           c.scaffale,
           l.id AS libro_id,
           l.titolo,
           l.isbn
    FROM copia c
    JOIN libro l ON l.id = c.libro_id
    WHERE l.archiviato_il IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM prestito p
        WHERE p.copia_id = c.id AND p.rientrato_il IS NULL
      )
  `,
})
export class CopiaDisponibile {
  @ViewColumn({ name: "copia_id" })
  copiaId!: number;

  @ViewColumn()
  inventario!: string;

  @ViewColumn()
  condizione!: number;

  @ViewColumn()
  scaffale!: string;

  @ViewColumn({ name: "libro_id" })
  libroId!: number;

  @ViewColumn()
  titolo!: string;

  @ViewColumn()
  isbn!: string;
}

@Entity({ name: "andamento_prestiti" })
export class AndamentoPrestiti {
  @PrimaryColumn({ name: "categoria_id", type: "int" })
  categoriaId!: number;

  @Column({ type: "varchar", length: 160 })
  categoria!: string;

  @Column({ type: "int" })
  prestiti!: number;
}
// @snippet viste fine

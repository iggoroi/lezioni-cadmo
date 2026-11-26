import { MigrationInterface, QueryRunner } from "typeorm";

// @snippet sql-viste inizio
export class Viste1732300003000 implements MigrationInterface {
  name = "Viste1732300003000";
  transaction = false;

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE VIEW copie_disponibili AS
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
    `);
    await q.query(`
      CREATE TABLE andamento_prestiti (
        categoria_id int NOT NULL PRIMARY KEY,
        categoria varchar(160) NOT NULL,
        prestiti int NOT NULL
      )
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE IF EXISTS andamento_prestiti`);
    await q.query(`DROP VIEW IF EXISTS copie_disponibili`);
  }
}
// @snippet sql-viste fine

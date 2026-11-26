import { MigrationInterface, QueryRunner } from "typeorm";

// @snippet completa inizio
/**
 * Seconda release: prima il backfill dei NULL, poi il CHECK.
 * MySQL valida il CHECK su tutte le righe, subito. Un 4 fa fallire l'ALTER
 * e questa istruzione non resta applicata. Il backfill, già eseguito, sì:
 * il DDL chiude da solo la transazione.
 */
export class CondizioneCompleta1732300002000 implements MigrationInterface {
  name = "CondizioneCompleta1732300002000";
  transaction = false;

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      UPDATE copia SET condizione = CASE
        WHEN EXISTS (
          SELECT 1 FROM libro l WHERE l.id = copia.libro_id AND l.anno < 1950
        ) THEN 3 ELSE 2
      END
      WHERE condizione IS NULL
    `);
    await q.query(`
      ALTER TABLE copia ADD CONSTRAINT ck_copia_condizione
      CHECK (condizione IS NOT NULL AND condizione BETWEEN 1 AND 3)
    `);
    await q.query(`ALTER TABLE copia MODIFY condizione int NOT NULL`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE copia DROP CHECK ck_copia_condizione`);
    await q.query(`ALTER TABLE copia MODIFY condizione int NULL`);
  }
}
// @snippet completa fine

import { MigrationInterface, QueryRunner } from "typeorm";

// @snippet espandi inizio
/**
 * Prima release: la colonna c'è, i vecchi dati restano NULL.
 * Il DEFAULT vale per le INSERT future, non riscrive lo storico.
 */
export class CondizioneEspandi1732300001000 implements MigrationInterface {
  name = "CondizioneEspandi1732300001000";
  transaction = false;

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE copia ADD COLUMN condizione int NULL`);
    await q.query(`ALTER TABLE copia ALTER COLUMN condizione SET DEFAULT 2`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE copia DROP COLUMN condizione`);
  }
}
// @snippet espandi fine

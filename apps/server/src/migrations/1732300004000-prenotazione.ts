import { MigrationInterface, QueryRunner } from "typeorm";

// @snippet prenota inizio
export class Prenotazione1732300004000 implements MigrationInterface {
  name = "Prenotazione1732300004000";
  transaction = false;

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE prenotazione (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        copia_id int NOT NULL,
        cliente_id int NOT NULL,
        creata_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        soddisfatta_il datetime(3) NULL,
        annullata_il datetime(3) NULL,
        chiave_attiva varchar(64) AS (
          CASE
            WHEN soddisfatta_il IS NULL AND annullata_il IS NULL
            THEN CONCAT(copia_id, '-', cliente_id)
            ELSE NULL
          END
        ) VIRTUAL,
        CONSTRAINT fk_prenotazione_copia FOREIGN KEY (copia_id) REFERENCES copia(id) ON DELETE CASCADE,
        CONSTRAINT fk_prenotazione_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id) ON DELETE CASCADE,
        UNIQUE KEY ux_prenotazione_attiva (chiave_attiva)
      )
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE IF EXISTS prenotazione`);
  }
}
// @snippet prenota fine

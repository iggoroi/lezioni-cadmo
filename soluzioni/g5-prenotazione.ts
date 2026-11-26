import {
  DataSource,
  IsNull,
  MigrationInterface,
  QueryRunner,
} from "typeorm";
import { Cliente } from "../apps/server/src/entities/cliente";
import { Copia } from "../apps/server/src/entities/copia";
import { Prenotazione } from "../apps/server/src/entities/prenotazione";

export class MigrazionePrenotazione implements MigrationInterface {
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

export async function prenota(
  ds: DataSource,
  copiaId: number,
  clienteId: number,
): Promise<number> {
  return ds.transaction(async (manager) => {
    await manager.query(`SELECT id FROM copia WHERE id = ? FOR UPDATE`, [copiaId]);
    const gia = await manager.findOne(Prenotazione, {
      where: {
        copia: { id: copiaId },
        cliente: { id: clienteId },
        soddisfattaIl: IsNull(),
        annullataIl: IsNull(),
      },
    });
    if (gia) throw new Error("Prenotazione già presente");
    const copia = await manager.findOneByOrFail(Copia, { id: copiaId });
    const cliente = await manager.findOneByOrFail(Cliente, { id: clienteId });
    const riga = await manager.save(
      manager.create(Prenotazione, { copia, cliente }),
    );
    return riga.id;
  });
}

export async function copiaDisponibile(
  ds: DataSource,
  copiaId: number,
): Promise<boolean> {
  const righe = await ds.query(
    `SELECT 1 FROM copie_disponibili WHERE copia_id = ?`,
    [copiaId],
  );
  return righe.length > 0;
}

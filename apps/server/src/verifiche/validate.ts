import { DataSource } from "typeorm";
import { Init1732300000000 } from "../migrations/1732300000000-init";
import { CondizioneEspandi1732300001000 } from "../migrations/1732300001000-condizione-espandi";
import { CondizioneCompleta1732300002000 } from "../migrations/1732300002000-condizione-completa";
import { opzioniSorgente } from "../data-source";
import { eliminaDatabase, ricreaDatabase, urlDatabase } from "./database";

export async function dimostraValidate(base: string): Promise<{
  fallita: string;
  ripresa: string;
}> {
  const nome = "cadmo_validate";
  await ricreaDatabase(base, nome);
  const url = urlDatabase(base, nome);
  const ds = new DataSource({
    ...opzioniSorgente(url, false),
    migrations: [Init1732300000000, CondizioneEspandi1732300001000],
    subscribers: [],
  });
  await ds.initialize();
  try {
    await ds.runMigrations();
    await ds.query(`
      INSERT INTO editore (nome, sigla, indirizzo_via, indirizzo_citta, indirizzo_cap)
      VALUES ('Editore Demo', 'DEM', 'Via 1', 'Roma', '00100')
    `);
    await ds.query(`INSERT INTO categoria (nome, livello) VALUES ('Narrativa', 0)`);
    await ds.query(`
      INSERT INTO libro (titolo, isbn, anno, prezzo, editore_id, categoria_id)
      VALUES ('Volume storto', '9780000000666', 1930, 10, 1, 1)
    `);
    await ds.query(`
      INSERT INTO copia (inventario, scaffale, libro_id, condizione)
      VALUES ('DEMO-1', 'Z', 1, 4)
    `);
    let fallita = "";
    const completa = new CondizioneCompleta1732300002000();
    const runner = ds.createQueryRunner();
    await runner.connect();
    try {
      try {
        await completa.up(runner);
        fallita = "La migrazione non è fallita, e invece doveva.";
      } catch (errore) {
        fallita = errore instanceof Error ? errore.message : String(errore);
      }
      await ds.query(`UPDATE copia SET condizione = 2 WHERE inventario = 'DEMO-1'`);
      await completa.up(runner);
    } finally {
      await runner.release();
    }
    const righe = await ds.query(
      `SELECT condizione FROM copia WHERE inventario = 'DEMO-1'`,
    );
    return {
      fallita,
      ripresa: `Dopo la correzione la condizione è ${righe[0]?.condizione}. Il vincolo è attivo.`,
    };
  } finally {
    if (ds.isInitialized) await ds.destroy();
    await eliminaDatabase(base, nome);
  }
}

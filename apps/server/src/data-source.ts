import "reflect-metadata";
import { DataSource, DataSourceOptions } from "typeorm";
import { SnakeNamingStrategy } from "typeorm-naming-strategies";
import { MemoriaCache } from "./cache/memoria";
import { entita } from "./entities";
import { Init1732300000000 } from "./migrations/1732300000000-init";
import { CondizioneEspandi1732300001000 } from "./migrations/1732300001000-condizione-espandi";
import { CondizioneCompleta1732300002000 } from "./migrations/1732300002000-condizione-completa";
import { Viste1732300003000 } from "./migrations/1732300003000-viste";
import { Prenotazione1732300004000 } from "./migrations/1732300004000-prenotazione";
import { AuditSubscriber } from "./subscribers/audit";

export const migrazioniBase = [
  Init1732300000000,
  CondizioneEspandi1732300001000,
  CondizioneCompleta1732300002000,
  Viste1732300003000,
];

export const migrazioni = [
  ...migrazioniBase,
  Prenotazione1732300004000,
];

// @snippet opzioni inizio
export function opzioniSorgente(
  url: string,
  complete = true,
): DataSourceOptions {
  return {
    type: "mysql",
    url,
    entities: entita,
    migrations: complete ? migrazioni : migrazioniBase,
    subscribers: [AuditSubscriber],
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
    migrationsTransactionMode: "each",
    logging: process.env.LOG_QUERY === "1" ? ["query", "error"] : ["error"],
    cache: {
      provider: () => new MemoriaCache(),
      duration: 5000,
    },
  };
}
// @snippet opzioni fine

export function creaSorgente(url: string, complete = true): DataSource {
  return new DataSource(opzioniSorgente(url, complete));
}

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Manca DATABASE_URL");

export const ds = creaSorgente(url, true);

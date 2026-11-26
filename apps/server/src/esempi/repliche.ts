import { DataSource } from "typeorm";

// @snippet repliche inizio
export function sorgenteConReplica(urlPrimario: string, urlLettura: string) {
  return new DataSource({
    type: "mysql",
    replication: {
      master: { url: urlPrimario },
      slaves: [{ url: urlLettura }],
    },
    entities: [],
    synchronize: false,
  });
}
// @snippet repliche fine

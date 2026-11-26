import { DataSource } from "typeorm";
import { Prestito } from "../entities/prestito";

// @snippet transazione-breve inizio
export async function prestaBreve(
  ds: DataSource,
  esegui: (manager: DataSource["manager"]) => Promise<Prestito>,
): Promise<Prestito> {
  return ds.transaction("READ COMMITTED", async (manager) => esegui(manager));
}
// @snippet transazione-breve fine

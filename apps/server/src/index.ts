import "reflect-metadata";
import path from "path";
import { caricaCorso } from "./corso/carica";
import { ds } from "./data-source";
import { creaApp } from "./http/app";
import { semina } from "./seed";

async function main(): Promise<void> {
  const root = process.env.CADMO_ROOT ?? path.resolve(__dirname, "../../..");
  const corso = caricaCorso(root);
  await ds.initialize();
  await ds.runMigrations();
  await semina(ds);
  const app = creaApp({ corso, root });
  const porta = Number(process.env.PORT ?? 8080);
  app.listen(porta, () => {
    console.log(`Cadmo in ascolto sulla porta ${porta}`);
  });
}

main().catch((errore) => {
  console.error(errore);
  process.exit(1);
});

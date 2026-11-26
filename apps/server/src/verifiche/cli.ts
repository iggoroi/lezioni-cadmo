import "reflect-metadata";
import path from "path";
import { verifica } from "./esegui";
import { MARCATORE_ESITO } from "./esito";

const IDS = [
  "ts-scheda",
  "g1-libro",
  "g2-volume",
  "g3-relazioni",
  "g4-prestito",
  "g5-prenotazione",
];

async function main(): Promise<void> {
  const fonte = process.argv[2];
  const id = process.argv[3];
  if ((fonte !== "studente" && fonte !== "soluzione") || !id) {
    throw new Error("Uso: cli.ts studente|soluzione <id|tutte>");
  }
  const base = process.env.DATABASE_URL;
  if (!base) throw new Error("Manca DATABASE_URL");
  const root = process.env.CADMO_ROOT ?? path.resolve(__dirname, "../../../..");
  const ids = id === "tutte" ? IDS : [id];
  const esiti = [];
  for (const corrente of ids) {
    const esito = await verifica(root, fonte, corrente, base);
    esiti.push({ id: corrente, ...esito });
    if (!esito.ok && id === "tutte") break;
  }
  const ok = esiti.every((e) => e.ok);
  process.stdout.write(
    `\n${MARCATORE_ESITO}${JSON.stringify({
      ok,
      messaggi: esiti.flatMap((e) =>
        e.messaggi.map((m) => (ids.length > 1 ? `${e.id}: ${m}` : m)),
      ),
      esiti,
    })}\n`,
  );
}

main().catch((errore) => {
  process.stderr.write(errore instanceof Error ? errore.stack ?? errore.message : String(errore));
  process.exit(1);
});

import fs from "fs";
import path from "path";
import {
  ArcoSchema,
  Blocco,
  Corso,
  Domanda,
  Inline,
  Lezione,
  NodoSchema,
  VoceMappa,
  VoceScaletta,
} from "./tipi";

const VARIANTI = new Set(["attenzione", "errore", "database", "ricorda"]);

export function caricaCorso(root: string): Corso {
  const snippet = raccogliSnippet(path.join(root, "apps", "server", "src"));
  const dir = path.join(root, "contenuti", "lezioni");
  const file = fs
    .readdirSync(dir)
    .filter((nome) => nome.endsWith(".md"))
    .sort();
  const lezioni = file.map((nome) => leggiLezione(path.join(dir, nome), snippet));
  const id = new Set(lezioni.map((l) => l.id));
  if (id.size !== lezioni.length) throw new Error("Id di lezione duplicati");
  const scaletta = JSON.parse(
    fs.readFileSync(path.join(root, "contenuti", "scaletta.json"), "utf8"),
  ) as VoceScaletta[];
  for (const voce of scaletta) {
    if (voce.lezione && !id.has(voce.lezione)) {
      throw new Error(`Scaletta: lezione sconosciuta ${voce.lezione}`);
    }
  }
  const mappa = JSON.parse(
    fs.readFileSync(path.join(root, "contenuti", "mappa.json"), "utf8"),
  ) as VoceMappa[];
  for (const voce of mappa) {
    if (!id.has(voce.lezione)) {
      throw new Error(`Mappa: lezione sconosciuta ${voce.lezione}`);
    }
  }
  const ripasso = JSON.parse(
    fs.readFileSync(path.join(root, "contenuti", "ripasso.json"), "utf8"),
  ) as Record<string, Domanda[]>;
  const schema = JSON.parse(
    fs.readFileSync(path.join(root, "contenuti", "schema.json"), "utf8"),
  ) as { nodi: NodoSchema[]; archi: ArcoSchema[] };
  const minuti = scaletta.reduce((s, v) => s + v.minuti, 0);
  const attesi = 135 + 1200;
  if (minuti !== attesi) {
    throw new Error(`La scaletta dura ${minuti} minuti, non ${attesi}`);
  }
  return { lezioni, scaletta, mappa, ripasso, schema };
}

function leggiLezione(
  file: string,
  snippet: Map<string, { file: string; codice: string }>,
): Lezione {
  const testo = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const match = testo.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`Frontmatter mancante in ${file}`);
  const meta = leggiMeta(match[1], file);
  const blocchi = leggiCorpo(match[2], snippet, file);
  return { ...meta, blocchi };
}

function leggiMeta(raw: string, file: string): Omit<Lezione, "blocchi"> {
  const linee = raw.split(/\r?\n/);
  const campi = new Map<string, string>();
  const obiettivi: string[] = [];
  let negliObiettivi = false;
  for (const linea of linee) {
    if (!linea.trim()) continue;
    const voce = linea.match(/^\s*-\s+(.*)$/);
    if (negliObiettivi && voce) {
      obiettivi.push(voce[1].trim());
      continue;
    }
    const campo = linea.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!campo) throw new Error(`Riga non valida in ${file}: ${linea}`);
    negliObiettivi = campo[1] === "obiettivi";
    if (!negliObiettivi) campi.set(campo[1], campo[2].trim());
  }
  const id = richiesto(campi, "id", file);
  const titolo = richiesto(campi, "titolo", file);
  const giorno = numero(campi.get("giorno"), "giorno", file);
  const ordine = numero(campi.get("ordine"), "ordine", file);
  const minuti = numero(campi.get("minuti"), "minuti", file);
  const esercizio = campi.get("esercizio") || null;
  if (obiettivi.length === 0) throw new Error(`Obiettivi mancanti in ${file}`);
  return { id, giorno, ordine, titolo, minuti, esercizio, obiettivi };
}

function richiesto(campi: Map<string, string>, nome: string, file: string): string {
  const valore = campi.get(nome);
  if (!valore) throw new Error(`Manca ${nome} in ${file}`);
  return valore;
}

function numero(valore: string | undefined, nome: string, file: string): number {
  const n = Number(valore);
  if (!Number.isFinite(n)) throw new Error(`${nome} non numerico in ${file}`);
  return n;
}

function leggiCorpo(
  corpo: string,
  snippet: Map<string, { file: string; codice: string }>,
  file: string,
): Blocco[] {
  const linee = corpo.split(/\r?\n/);
  const blocchi: Blocco[] = [];
  let i = 0;
  const acc: string[] = [];
  const svuota = () => {
    const testo = acc.join("\n").trim();
    acc.length = 0;
    if (!testo) return;
    for (const pezzo of testo.split(/\n{2,}/)) {
      const righe = pezzo.split("\n").filter((r) => r.trim());
      if (righe.every((r) => /^-\s+/.test(r.trim()))) {
        blocchi.push({
          tipo: "elenco",
          voci: righe.map((r) => inline(r.trim().replace(/^-\s+/, ""))),
        });
      } else {
        blocchi.push({ tipo: "paragrafo", inline: inline(righe.join(" ")) });
      }
    }
  };
  while (i < linee.length) {
    const linea = linee[i];
    const titolo = linea.match(/^(#{2,3})\s+(.*)$/);
    const snippetRiga = linea.match(/^:::snippet\s+(\S+)\s+(\S+)\s*$/);
    const apertura = linea.match(/^:::(\w+)\s*$/);
    const codice = linea.match(/^```(\w*)\s*$/);
    if (titolo || snippetRiga || apertura || codice) svuota();
    if (titolo) {
      blocchi.push({
        tipo: "titolo",
        livello: titolo[1].length === 2 ? 2 : 3,
        testo: titolo[2].trim(),
      });
      i += 1;
      continue;
    }
    if (snippetRiga) {
      const id = snippetRiga[2];
      const trovato = snippet.get(id);
      if (!trovato) throw new Error(`Snippet ${id} mancante, citato in ${file}`);
      blocchi.push({
        tipo: "snippet",
        file: trovato.file,
        id,
        codice: trovato.codice.replace(/\s+$/, ""),
      });
      i += 1;
      if (linee[i]?.trim() === ":::") i += 1;
      continue;
    }
    if (apertura && (VARIANTI.has(apertura[1]) || apertura[1] === "esercizio")) {
      const nome = apertura[1];
      const corpoBlocco: string[] = [];
      i += 1;
      while (i < linee.length && linee[i].trim() !== ":::") {
        corpoBlocco.push(linee[i]);
        i += 1;
      }
      if (i >= linee.length) throw new Error(`Blocco ::: non chiuso in ${file}`);
      i += 1;
      const paragrafi = corpoBlocco
        .join("\n")
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => inline(p.replace(/\n/g, " ")));
      if (nome === "esercizio") {
        const idEsercizio = linee[i - 1] ? "" : "";
        const prima = corpoBlocco.join("\n");
        const idMatch = prima.match(/^id:\s*(\S+)\s*\n([\s\S]*)$/);
        if (!idMatch) {
          throw new Error(`Esercizio senza id in ${file}`);
        }
        blocchi.push({
          tipo: "esercizio",
          id: idMatch[1],
          paragrafi: idMatch[2]
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p) => inline(p.replace(/\n/g, " "))),
        });
        void idEsercizio;
      } else {
        blocchi.push({
          tipo: "richiamo",
          variante: nome as "attenzione",
          paragrafi,
        });
      }
      continue;
    }
    if (codice) {
      const linguaggio = codice[1] || "text";
      const righe: string[] = [];
      i += 1;
      while (i < linee.length && !linee[i].startsWith("```")) {
        righe.push(linee[i]);
        i += 1;
      }
      if (i >= linee.length) throw new Error(`Codice non chiuso in ${file}`);
      i += 1;
      blocchi.push({ tipo: "codice", linguaggio, codice: righe.join("\n") });
      continue;
    }
    acc.push(linea);
    i += 1;
  }
  svuota();
  return blocchi;
}

function inline(testo: string): Inline[] {
  const parti: Inline[] = [];
  const re =
    /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;
  let ultimo = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(testo))) {
    if (match.index > ultimo) {
      parti.push({ tipo: "testo", testo: testo.slice(ultimo, match.index) });
    }
    if (match[1] != null) parti.push({ tipo: "forte", testo: match[1] });
    else if (match[2] != null) parti.push({ tipo: "codice", testo: match[2] });
    else parti.push({ tipo: "link", testo: match[3], href: match[4] });
    ultimo = match.index + match[0].length;
  }
  if (ultimo < testo.length) {
    parti.push({ tipo: "testo", testo: testo.slice(ultimo) });
  }
  return parti.filter((p) => !(p.tipo === "testo" && p.testo === ""));
}

function raccogliSnippet(dir: string): Map<string, { file: string; codice: string }> {
  const mappa = new Map<string, { file: string; codice: string }>();
  const visita = (cartella: string) => {
    for (const nome of fs.readdirSync(cartella)) {
      const pieno = path.join(cartella, nome);
      const stat = fs.statSync(pieno);
      if (stat.isDirectory()) {
        visita(pieno);
        continue;
      }
      if (!nome.endsWith(".ts")) continue;
      const testo = fs.readFileSync(pieno, "utf8");
      const re =
        /[ \t]*\/\/ @snippet ([\w-]+) inizio\r?\n([\s\S]*?)\r?\n[ \t]*\/\/ @snippet \1 fine/g;
      let match: RegExpExecArray | null;
      while ((match = re.exec(testo))) {
        if (mappa.has(match[1])) {
          throw new Error(`Snippet duplicato: ${match[1]}`);
        }
        const relativo = path
          .relative(path.join(dir, "..", "..", ".."), pieno)
          .replace(/\\/g, "/");
        mappa.set(match[1], { file: relativo, codice: match[2] });
      }
    }
  };
  visita(dir);
  return mappa;
}

import path from "path";
import { spawn } from "child_process";
import express, { NextFunction, Request, Response } from "express";
import { IsNull, QueryFailedError } from "typeorm";
import { Corso } from "../corso/tipi";
import { ds } from "../data-source";
import { Argomento } from "../entities/argomento";
import { Categoria } from "../entities/categoria";
import { Cliente } from "../entities/cliente";
import { Copia } from "../entities/copia";
import { CorsoAula } from "../entities/corso";
import { CorsoConsegna, CorsoProgresso, CorsoRipasso, CorsoStudente } from "../entities/corso";
import { Libro } from "../entities/libro";
import { diarioListener } from "../entities/diario";
import { ErroreBanco } from "../servizi/errori";
import {
  aggiornaTitoloSilenzioso,
  cercaLibri,
  schedaLibro,
} from "../servizi/catalogo";
import { cicloListener, presta, prestitiAperti, rientra } from "../servizi/prestiti";
import {
  aggiornaAndamento,
  andamento,
  dimostrazioneScritture,
  disponibili,
  tracce,
} from "../servizi/report";
import { Prenotazione } from "../entities/prenotazione";
import {
  cancellaCookie,
  docenteValido,
  leggiCookie,
  nuovoToken,
  scriviCookie,
  tokenDocente,
} from "./cookie";
import { estraiEsito } from "../verifiche/esito";
import { dimostraValidate } from "../verifiche/validate";

type Contesto = { corso: Corso; root: string };

let verificaOccupata = false;

export function creaApp(ctx: Contesto) {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", async (_req, res, next) => {
    try {
      await ds.query("SELECT 1");
      res.json({ ok: true });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/profili", async (req, res, next) => {
    try {
      const nome = String(req.body?.nome ?? "").trim();
      if (!/^[\p{L}][\p{L}\s'.-]{1,39}$/u.test(nome)) {
        res.status(400).json({ errore: "Scrivi nome e cognome, fra 2 e 40 caratteri." });
        return;
      }
      const repo = ds.getRepository(CorsoStudente);
      const esistente = await repo.findOne({ where: { nome }, order: { id: "DESC" } });
      if (esistente) {
        scriviCookie(res, "cadmo_profilo", esistente.token);
        res.json({ id: esistente.id, nome: esistente.nome });
        return;
      }
      const studente = await repo.save(repo.create({ nome, token: nuovoToken() }));
      scriviCookie(res, "cadmo_profilo", studente.token);
      res.json({ id: studente.id, nome: studente.nome });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/profili/esci", (_req, res) => {
    cancellaCookie(res, "cadmo_profilo");
    res.json({ ok: true });
  });

  app.get("/api/profili/me", async (req, res, next) => {
    try {
      const studente = await studenteDa(req);
      if (!studente) {
        res.status(401).json({ errore: "Nessun profilo" });
        return;
      }
      res.json({ id: studente.id, nome: studente.nome });
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/lezioni", async (req, res, next) => {
    try {
      const studente = await studenteDa(req);
      const fatte = await stati(studente);
      res.json(
        ctx.corso.lezioni
          .slice()
          .sort((a, b) => a.giorno - b.giorno || a.ordine - b.ordine)
          .map((lezione) => ({
            id: lezione.id,
            giorno: lezione.giorno,
            ordine: lezione.ordine,
            titolo: lezione.titolo,
            minuti: lezione.minuti,
            esercizio: lezione.esercizio,
            stato: fatte.get(lezione.id) ?? "da-fare",
          })),
      );
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/lezioni/:id", (req, res) => {
    const lezione = ctx.corso.lezioni.find((l) => l.id === req.params.id);
    if (!lezione) {
      res.status(404).json({ errore: "Lezione non trovata" });
      return;
    }
    res.json(lezione);
  });

  app.get("/api/scaletta", (_req, res) => res.json(ctx.corso.scaletta));
  app.get("/api/mappa", (_req, res) => res.json(ctx.corso.mappa));
  app.get("/api/schema", (_req, res) => res.json(ctx.corso.schema));

  app.get("/api/oggi", async (req, res, next) => {
    try {
      const studente = await studenteDa(req);
      if (!studente) {
        res.status(401).json({ errore: "Nessun profilo" });
        return;
      }
      const fatte = await stati(studente);
      const lezioni = ctx.corso.lezioni
        .slice()
        .sort((a, b) => a.giorno - b.giorno || a.ordine - b.ordine);
      const corrente = lezioni.find((l) => fatte.get(l.id) !== "superata") ?? null;
      const giorno = corrente?.giorno ?? 5;
      const consegne = await ds.getRepository(CorsoConsegna).find({
        where: { studente: { id: studente.id } },
        order: { id: "DESC" },
        take: 12,
      });
      const ripassoFatto = await ds.getRepository(CorsoRipasso).findOne({
        where: { studente: { id: studente.id }, giorno },
      });
      const domande = ctx.corso.ripasso[String(giorno)] ?? [];
      res.json({
        profilo: { id: studente.id, nome: studente.nome },
        giorno,
        lezioneCorrente: corrente?.id ?? null,
        fatte: lezioni.filter((l) => fatte.get(l.id) === "superata").length,
        totali: lezioni.length,
        scaletta: ctx.corso.scaletta.filter((v) => v.giorno === giorno),
        lezioni: lezioni.map((l) => ({
          id: l.id,
          giorno: l.giorno,
          titolo: l.titolo,
          minuti: l.minuti,
          esercizio: l.esercizio,
          stato: fatte.get(l.id) ?? "da-fare",
        })),
        consegne: consegne.map((c) => ({
          esercizioId: c.esercizioId,
          esito: c.esito,
          output: c.output,
          tentativo: c.tentativo,
          quando: c.quando,
        })),
        ripasso: domande.length
          ? {
              giorno,
              domande: domande.map(({ id, testo, scelte }) => ({ id, testo, scelte })),
              esito: ripassoFatto
                ? { punteggio: ripassoFatto.punteggio, su: ripassoFatto.su }
                : null,
            }
          : null,
      });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/progresso/:id", async (req, res, next) => {
    try {
      const studente = await studenteDa(req);
      if (!studente) {
        res.status(401).json({ errore: "Nessun profilo" });
        return;
      }
      const lezione = ctx.corso.lezioni.find((l) => l.id === req.params.id);
      if (!lezione) {
        res.status(404).json({ errore: "Lezione non trovata" });
        return;
      }
      if (lezione.esercizio) {
        res.status(400).json({ errore: "Questa lezione si chiude con la verifica." });
        return;
      }
      await segna(studente, lezione.id, "superata");
      res.json({ ok: true });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/ripasso", async (req, res, next) => {
    try {
      const studente = await studenteDa(req);
      if (!studente) {
        res.status(401).json({ errore: "Nessun profilo" });
        return;
      }
      const giorno = Number(req.body?.giorno);
      const domande = ctx.corso.ripasso[String(giorno)];
      if (!domande) {
        res.status(400).json({ errore: "Ripasso non previsto" });
        return;
      }
      const risposte = (req.body?.risposte ?? {}) as Record<string, number>;
      let punteggio = 0;
      for (const domanda of domande) {
        if (risposte[domanda.id] === domanda.giusta) punteggio += 1;
      }
      const repo = ds.getRepository(CorsoRipasso);
      const esistente = await repo.findOne({
        where: { studente: { id: studente.id }, giorno },
      });
      const riga =
        esistente ??
        repo.create({ studente, giorno, risposte, punteggio, su: domande.length });
      riga.risposte = risposte;
      riga.punteggio = punteggio;
      riga.su = domande.length;
      await repo.save(riga);
      res.json({ punteggio, su: domande.length });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/verifiche/:id", async (req, res, next) => {
    try {
      const studente = await studenteDa(req);
      if (!studente) {
        res.status(401).json({ errore: "Nessun profilo" });
        return;
      }
      const id = req.params.id;
      const lezione = ctx.corso.lezioni.find((l) => l.esercizio === id);
      if (!lezione) {
        res.status(404).json({ errore: "Esercizio non trovato" });
        return;
      }
      if (verificaOccupata) {
        res.status(409).json({ errore: "Una verifica è già in corso su questa postazione." });
        return;
      }
      verificaOccupata = true;
      try {
        const esito = await lanciaVerifica(ctx.root, id);
        const tentativi = await ds.getRepository(CorsoConsegna).count({
          where: { studente: { id: studente.id }, esercizioId: id },
        });
        const output = esito.messaggi.join("\n").slice(0, 8000);
        await ds.getRepository(CorsoConsegna).save(
          ds.getRepository(CorsoConsegna).create({
            studente,
            esercizioId: id,
            esito: esito.ok ? "superata" : "fallita",
            output: output || (esito.ok ? "Verifica superata." : "Verifica non superata."),
            tentativo: tentativi + 1,
          }),
        );
        let aula: "inviato" | "non inviato" | "disattivato" = "disattivato";
        if (esito.ok) {
          await segna(studente, lezione.id, "superata");
          aula = await inviaAula({
            nome: studente.nome,
            lezioneId: lezione.id,
            esercizioId: id,
            esito: "superata",
            output: output || "Verifica superata.",
          });
        }
        res.json({ ...esito, tentativo: tentativi + 1, aula });
      } finally {
        verificaOccupata = false;
      }
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/banco/catalogo", async (req, res, next) => {
    try {
      const libri = await cercaLibri(ds, String(req.query.q ?? ""));
      res.json(
        libri.map((libro) => ({
          id: libro.id,
          titolo: libro.titolo,
          anno: libro.anno,
          prezzo: libro.prezzo,
          numeroCopie: libro.numeroCopie,
          editore: libro.editore?.nome ?? "",
          categoria: libro.categoria?.nome ?? "",
        })),
      );
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/banco/categorie", async (_req, res, next) => {
    try {
      const radici = await ds.getTreeRepository(Categoria).findTrees();
      const nodo = (categoria: Categoria): unknown => ({
        id: categoria.id,
        nome: categoria.nome,
        livello: categoria.livello,
        figli: (categoria.figli ?? []).map(nodo),
      });
      res.json(radici.map(nodo));
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/banco/libri/:id", async (req, res, next) => {
    try {
      const libro = await schedaLibro(ds, Number(req.params.id));
      const ids = libro.copie.map((c) => c.id);
      const aperti = new Set(
        ids.length
          ? (
              await ds.query(
                `SELECT copia_id FROM prestito WHERE rientrato_il IS NULL AND copia_id IN (${ids.map(() => "?").join(",")})`,
                ids,
              )
            ).map((r: { copia_id: number }) => r.copia_id)
          : [],
      );
      res.json({
        id: libro.id,
        titolo: libro.titolo,
        isbn: libro.isbn,
        anno: libro.anno,
        prezzo: libro.prezzo,
        scheda: libro.scheda,
        diario: libro.diario,
        notaArchivio: libro.notaArchivio,
        version: libro.version,
        numeroCopie: libro.numeroCopie,
        antico: libro.antico,
        editore: {
          nome: libro.editore.nome,
          sigla: libro.editore.sigla,
          indirizzo: libro.editore.indirizzo,
        },
        categoria: libro.categoria?.nome ?? "",
        contributi: (libro.contributi ?? []).map((riga) => ({
          ruolo: riga.ruolo,
          autore: riga.autore?.nome ?? "",
        })),
        argomenti: ((libro as Libro & { argomenti?: Argomento[] }).argomenti ?? []).map(
          (a) => a.nome,
        ),
        copie: libro.copie.map((copia) => ({
          id: copia.id,
          inventario: copia.inventario,
          scaffale: copia.scaffale,
          condizione: copia.condizione,
          inPrestito: aperti.has(copia.id),
        })),
      });
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/banco/clienti", async (_req, res, next) => {
    try {
      const clienti = await ds.getRepository(Cliente).find({
        relations: { tessera: true },
        order: { nome: "ASC" },
      });
      res.json(
        clienti.map((c) => ({
          id: c.id,
          nome: c.nome,
          email: c.email,
          tessera: c.tessera?.codice ?? "",
        })),
      );
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/banco/prestiti", async (_req, res, next) => {
    try {
      const righe = await prestitiAperti(ds);
      res.json(
        righe.map((p) => ({
          id: p.id,
          protocollo: p.protocollo,
          inventario: p.copia?.inventario,
          titolo: p.copia?.libro?.titolo,
          cliente: p.cliente?.nome,
          scadenza: p.scadenzaIl,
          scaduto: p.scaduto,
        })),
      );
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/banco/prestiti", async (req, res, next) => {
    try {
      const prestito = await presta(ds, Number(req.body.copiaId), Number(req.body.clienteId));
      res.json({ id: prestito.id, protocollo: prestito.protocollo });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/banco/rientri", async (req, res, next) => {
    try {
      await rientra(ds, Number(req.body.prestitoId));
      res.json({ ok: true });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/banco/prenotazioni", async (req, res, next) => {
    try {
      const copiaId = Number(req.body.copiaId);
      const clienteId = Number(req.body.clienteId);
      const id = await ds.transaction(async (manager) => {
        const copia = await manager.findOne(Copia, {
          where: { id: copiaId },
          lock: { mode: "pessimistic_write" },
        });
        const cliente = await manager.findOneBy(Cliente, { id: clienteId });
        if (!copia || !cliente) throw new ErroreBanco("Copia o cliente inesistente");
        const gia = await manager.findOne(Prenotazione, {
          where: {
            copia: { id: copiaId },
            cliente: { id: clienteId },
            soddisfattaIl: IsNull(),
            annullataIl: IsNull(),
          },
        });
        if (gia) throw new ErroreBanco("Prenotazione già presente");
        const riga = await manager.save(manager.create(Prenotazione, { copia, cliente }));
        return riga.id;
      });
      res.json({ id });
    } catch (errore) {
      next(giaPrenotata(errore) ? new ErroreBanco("Prenotazione già presente") : errore);
    }
  });

  app.get("/api/banco/disponibili", async (_req, res, next) => {
    try {
      res.json(await disponibili(ds));
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/banco/andamento", async (_req, res, next) => {
    try {
      res.json(await andamento(ds));
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/banco/andamento/aggiorna", async (_req, res, next) => {
    try {
      await aggiornaAndamento(ds);
      res.json(await andamento(ds));
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/banco/traccia", async (_req, res, next) => {
    try {
      const righe = await tracce(ds);
      res.json(
        righe.map((t) => ({
          id: t.id,
          entita: t.entita,
          entitaId: t.entitaId,
          azione: t.azione,
          quando: t.quando,
        })),
      );
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/banco/dimostrazioni/ciclo", async (_req, res, next) => {
    try {
      res.json(await cicloListener(ds));
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/banco/dimostrazioni/silenzioso", async (req, res, next) => {
    try {
      const prima = diarioListener.length;
      await aggiornaTitoloSilenzioso(ds, Number(req.body.libroId), "Titolo momentaneo");
      res.json({ eventi: diarioListener.slice(prima) });
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/banco/dimostrazioni/scritture", async (_req, res, next) => {
    try {
      res.json(await dimostrazioneScritture(ds));
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/docente/entra", (req, res) => {
    const password = process.env.DOCENTE_PASSWORD || "cadmo-docente";
    if (req.body?.password !== password) {
      res.status(401).json({ errore: "Password non riconosciuta" });
      return;
    }
    scriviCookie(res, "cadmo_docente", tokenDocente(password));
    res.json({ ok: true });
  });

  app.post("/api/docente/esci", (_req, res) => {
    cancellaCookie(res, "cadmo_docente");
    res.json({ ok: true });
  });

  app.get("/api/docente/stato", (req, res) => {
    res.json({ dentro: docenteDa(req) });
  });

  app.get("/api/docente/profili", async (req, res, next) => {
    try {
      if (!docenteDa(req)) {
        res.status(401).json({ errore: "Area docente" });
        return;
      }
      const studenti = await ds.getRepository(CorsoStudente).find({ order: { nome: "ASC" } });
      const progressi = await ds.getRepository(CorsoProgresso).find({
        relations: { studente: true },
      });
      res.json(
        studenti.map((s) => ({
          id: s.id,
          nome: s.nome,
          superate: progressi.filter(
            (p) => p.studente.id === s.id && p.stato === "superata",
          ).length,
        })),
      );
    } catch (errore) {
      next(errore);
    }
  });

  app.delete("/api/docente/profili/:id", async (req, res, next) => {
    try {
      if (!docenteDa(req)) {
        res.status(401).json({ errore: "Area docente" });
        return;
      }
      await ds.getRepository(CorsoStudente).delete({ id: Number(req.params.id) });
      res.json({ ok: true });
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/docente/soluzioni", (req, res) => {
    if (!docenteDa(req)) {
      res.status(401).json({ errore: "Area docente" });
      return;
    }
    res.json(["ts-scheda", "g1-libro", "g2-volume", "g3-relazioni", "g4-prestito", "g5-prenotazione"]);
  });

  app.get("/api/docente/soluzioni/:id", (req, res, next) => {
    try {
      if (!docenteDa(req)) {
        res.status(401).json({ errore: "Area docente" });
        return;
      }
      const id = req.params.id.replace(/[^a-z0-9-]/g, "");
      const file = path.join(ctx.root, "soluzioni", `${id}.ts`);
      res.type("text/plain").send(require("fs").readFileSync(file, "utf8"));
    } catch (errore) {
      next(errore);
    }
  });

  app.get("/api/docente/aula", async (req, res, next) => {
    try {
      if (!docenteDa(req)) {
        res.status(401).json({ errore: "Area docente" });
        return;
      }
      const righe = await ds.getRepository(CorsoAula).find({ order: { id: "DESC" }, take: 300 });
      res.json(
        righe.map((r) => ({
          nome: r.nomeStudente,
          lezioneId: r.lezioneId,
          esercizioId: r.esercizioId,
          esito: r.esito,
          quando: r.quando,
        })),
      );
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/docente/validate", async (req, res, next) => {
    try {
      if (!docenteDa(req)) {
        res.status(401).json({ errore: "Area docente" });
        return;
      }
      const base = process.env.DATABASE_URL;
      if (!base) throw new Error("Manca DATABASE_URL");
      res.json(await dimostraValidate(base));
    } catch (errore) {
      next(errore);
    }
  });

  app.post("/api/aula/progresso", async (req, res, next) => {
    try {
      const atteso = process.env.CODICE_AULA;
      if (!atteso) {
        res.status(404).json({ errore: "Questa istanza non raccoglie l'aula" });
        return;
      }
      if (req.header("x-codice-aula") !== atteso) {
        res.status(401).json({ errore: "Codice aula non valido" });
        return;
      }
      await ds.getRepository(CorsoAula).save(
        ds.getRepository(CorsoAula).create({
          nomeStudente: String(req.body?.nome ?? "Senza nome").slice(0, 80),
          lezioneId: String(req.body?.lezioneId ?? ""),
          esercizioId: req.body?.esercizioId ? String(req.body.esercizioId) : null,
          esito: String(req.body?.esito ?? ""),
          output: String(req.body?.output ?? "").slice(0, 2000),
        }),
      );
      res.json({ ok: true });
    } catch (errore) {
      next(errore);
    }
  });

  const web = path.join(ctx.root, "apps", "web", "dist");
  app.use(express.static(web));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) {
      next();
      return;
    }
    res.sendFile(path.join(web, "index.html"), (errore) => {
      if (errore) next();
    });
  });

  app.use((errore: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (errore instanceof ErroreBanco) {
      res.status(400).json({ errore: errore.message });
      return;
    }
    console.error(errore);
    const messaggio = errore instanceof Error ? errore.message : "Errore interno";
    res.status(500).json({ errore: messaggio });
  });

  return app;
}

function giaPrenotata(errore: unknown): boolean {
  if (!(errore instanceof QueryFailedError)) return false;
  const codice = (errore.driverError as { code?: string }).code;
  const errno = (errore.driverError as { errno?: number }).errno;
  return codice === "ER_DUP_ENTRY" || errno === 1062;
}

async function studenteDa(req: Request): Promise<CorsoStudente | null> {
  const token = leggiCookie(req, "cadmo_profilo");
  if (!token) return null;
  return ds.getRepository(CorsoStudente).findOneBy({ token });
}

function docenteDa(req: Request): boolean {
  return docenteValido(
    leggiCookie(req, "cadmo_docente"),
    process.env.DOCENTE_PASSWORD || "cadmo-docente",
  );
}

async function stati(studente: CorsoStudente | null): Promise<Map<string, string>> {
  const mappa = new Map<string, string>();
  if (!studente) return mappa;
  const righe = await ds.getRepository(CorsoProgresso).find({
    where: { studente: { id: studente.id } },
  });
  for (const riga of righe) mappa.set(riga.lezioneId, riga.stato);
  return mappa;
}

async function segna(
  studente: CorsoStudente,
  lezioneId: string,
  stato: "letta" | "superata",
): Promise<void> {
  const repo = ds.getRepository(CorsoProgresso);
  const esistente = await repo.findOne({
    where: { studente: { id: studente.id }, lezioneId },
  });
  if (esistente) {
    esistente.stato = stato;
    await repo.save(esistente);
    return;
  }
  await repo.save(repo.create({ studente, lezioneId, stato }));
}

async function inviaAula(corpo: unknown): Promise<"inviato" | "non inviato" | "disattivato"> {
  const url = process.env.AULA_URL;
  const codice = process.env.CODICE_AULA;
  if (!url || !codice) return "disattivato";
  try {
    const risposta = await fetch(`${url.replace(/\/$/, "")}/api/aula/progresso`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-codice-aula": codice },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(3000),
    });
    return risposta.ok ? "inviato" : "non inviato";
  } catch {
    return "non inviato";
  }
}

function lanciaVerifica(
  root: string,
  id: string,
): Promise<{ ok: boolean; messaggi: string[] }> {
  const serverRoot = path.join(root, "apps", "server");
  const tsnode = path.join(serverRoot, "node_modules", "ts-node", "dist", "bin.js");
  const cli = path.join(serverRoot, "src", "verifiche", "cli.ts");
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [tsnode, "--transpile-only", cli, "studente", id],
      { cwd: serverRoot, env: { ...process.env, CADMO_ROOT: root } },
    );
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), 90000);
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", (errore) => {
      clearTimeout(timer);
      reject(errore);
    });
    child.on("close", (codice) => {
      clearTimeout(timer);
      if (codice !== 0) {
        resolve({
          ok: false,
          messaggi: [(stderr || stdout || `Verifica interrotta (${codice})`).slice(0, 4000)],
        });
        return;
      }
      const esito = estraiEsito(stdout);
      if (!esito) {
        resolve({ ok: false, messaggi: [(stdout || stderr || "Verifica senza esito").slice(0, 4000)] });
        return;
      }
      resolve(esito);
    });
  });
}

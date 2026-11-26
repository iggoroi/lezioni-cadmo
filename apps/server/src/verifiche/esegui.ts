import path from "path";
import { DataSource, DataSourceOptions, IsNull } from "typeorm";
import { SnakeNamingStrategy } from "typeorm-naming-strategies";
import { creaSorgente } from "../data-source";
import { eliminaDatabase, ricreaDatabase, urlDatabase } from "./database";
import { controllaScheda } from "./typescript";

export type Esito = { ok: boolean; messaggi: string[] };

type Modulo = Record<string, unknown>;

const BASE = ["id", "titolo", "isbn", "anno"];

export async function verifica(
  root: string,
  fonte: "studente" | "soluzione",
  id: string,
  baseUrl: string,
): Promise<Esito> {
  const nomeDb = fonte === "soluzione" ? "cadmo_soluzioni" : "cadmo_check";
  const file = path.join(
    root,
    fonte === "studente" ? "laboratorio/esercizi" : "soluzioni",
    `${id}.ts`,
  );
  let modulo: Modulo;
  try {
    const risolto = require.resolve(file);
    delete require.cache[risolto];
    modulo = require(risolto) as Modulo;
  } catch (errore) {
    return { ok: false, messaggi: [messaggio(errore)] };
  }
  if (id === "ts-scheda") {
    const messaggi = await controllaScheda(modulo);
    return { ok: messaggi.length === 0, messaggi };
  }
  await ricreaDatabase(baseUrl, nomeDb);
  const url = urlDatabase(baseUrl, nomeDb);
  try {
    const messaggi = await esegui(id, modulo, url, root);
    return { ok: messaggi.length === 0, messaggi };
  } catch (errore) {
    return { ok: false, messaggi: [messaggio(errore)] };
  } finally {
    await eliminaDatabase(baseUrl, nomeDb);
  }
}

async function esegui(
  id: string,
  modulo: Modulo,
  url: string,
  root: string,
): Promise<string[]> {
  if (id === "g1-libro") return g1(modulo, url);
  if (id === "g2-volume") return g2(modulo, url);
  if (id === "g3-relazioni") return g3(modulo, url, root);
  if (id === "g4-prestito") return g4(modulo, url, root);
  if (id === "g5-prenotazione") return g5(modulo, url);
  return [`Esercizio sconosciuto: ${id}`];
}

function opzioni(url: string, entities: Function[]): DataSourceOptions {
  return {
    type: "mysql",
    url,
    entities,
    synchronize: true,
    logging: false,
    namingStrategy: new SnakeNamingStrategy(),
  };
}

async function g1(modulo: Modulo, url: string): Promise<string[]> {
  const Libro = modulo.Libro as Function | undefined;
  if (!Libro) return ["Esporta la classe Libro."];
  const ds = new DataSource(opzioni(url, [Libro]));
  await ds.initialize();
  try {
    const errori: string[] = [];
    const meta = ds.getMetadata(Libro);
    for (const nome of BASE) {
      if (!meta.findColumnWithPropertyName(nome)) {
        errori.push(`Manca la proprietà ${nome}.`);
      }
    }
    const isbn = meta.findColumnWithPropertyName("isbn");
    const colonnaIsbn = (colonne: { propertyName: string }[]) =>
      colonne.some((c) => c.propertyName === "isbn");
    const univoco =
      meta.uniques.some((u) => colonnaIsbn(u.columns)) ||
      meta.indices.some((i) => i.isUnique && colonnaIsbn(i.columns));
    if (isbn && !univoco) errori.push("isbn deve essere univoco.");
    const anno = meta.findColumnWithPropertyName("anno");
    if (anno && anno.type !== "int" && anno.type !== Number && anno.type !== "integer") {
      errori.push('anno deve avere type: "int".');
    }
    if (errori.length) return errori;
    const id = await chiama<number>(modulo, "creaLibro", [
      ds.manager,
      { titolo: "Fontamara", isbn: "9780000000099", anno: 1933 },
    ]);
    if (typeof id === "string") return [id];
    if (typeof id !== "number") return ["creaLibro deve restituire l'id numerico."];
    const trovato = await chiama<{ titolo: string; anno: number } | null>(
      modulo,
      "trovaPerIsbn",
      [ds.manager, "9780000000099"],
    );
    if (typeof trovato === "string") return [trovato];
    if (!trovato || trovato.titolo !== "Fontamara" || trovato.anno !== 1933) {
      return ["trovaPerIsbn non restituisce il libro appena creato."];
    }
    const secondo = await chiama(modulo, "creaLibro", [
      ds.manager,
      { titolo: "Altro", isbn: "9780000000098", anno: 1950 },
    ]);
    if (typeof secondo === "string") return [secondo];
    const titoli = await chiama<string[]>(modulo, "elencaTitoli", [ds.manager]);
    if (typeof titoli === "string") return [titoli];
    if (JSON.stringify(titoli) !== JSON.stringify(["Altro", "Fontamara"])) {
      return ["elencaTitoli deve restituire i titoli in ordine alfabetico."];
    }
    const duplicato = await chiama(modulo, "creaLibro", [
      ds.manager,
      { titolo: "Copia", isbn: "9780000000099", anno: 1933 },
    ]);
    if (typeof duplicato !== "string") {
      return ["Un ISBN ripetuto deve essere rifiutato dal database."];
    }
    const assente = await chiama(modulo, "trovaPerIsbn", [ds.manager, "000"]);
    if (typeof assente === "string") return [assente];
    if (assente !== null) return ["Se l'ISBN non esiste, trovaPerIsbn restituisce null."];
    return [];
  } finally {
    await ds.destroy();
  }
}

async function g2(modulo: Modulo, url: string): Promise<string[]> {
  const Volume = modulo.Volume as Function | undefined;
  if (!Volume) return ["Esporta la classe Volume."];
  const ds = new DataSource(opzioni(url, [Volume]));
  await ds.initialize();
  try {
    const errori: string[] = [];
    const meta = ds.getMetadata(Volume);
    const nomi = new Set(meta.columns.map((c) => c.databaseName));
    for (const attesa of [
      "titolo",
      "anno",
      "prezzo",
      "scheda",
      "collocazione_sala",
      "collocazione_palchetto",
      "creato_il",
      "aggiornato_il",
      "archiviato_il",
      "version",
    ]) {
      if (!nomi.has(attesa)) errori.push(`Manca la colonna ${attesa}.`);
    }
    if (!meta.deleteDateColumn) errori.push("Manca @DeleteDateColumn.");
    if (!meta.versionColumn) errori.push("Manca @VersionColumn.");
    if (!meta.createDateColumn || !meta.updateDateColumn) {
      errori.push("Mancano le colonne di creazione e aggiornamento.");
    }
    if (!meta.checks.some((c) => String(c.expression).includes("1450"))) {
      errori.push("Manca il CHECK sull'anno, con il limite 1450.");
    }
    if (
      !meta.indices.some((i) =>
        i.columns.some((c) => c.propertyName === "titolo" || c.databaseName === "titolo"),
      )
    ) {
      errori.push("Manca un indice su titolo.");
    }
    // TypeORM salta i CHECK su MySQL. Il decoratore c'è: lo installiamo noi.
    for (const check of meta.checks) {
      await ds.query(
        `ALTER TABLE \`${meta.tableName}\` ADD CONSTRAINT \`${check.name}\` CHECK (${check.expression})`,
      );
    }
    if (errori.length) return errori;
    const dati = {
      titolo: "  Senilità  ",
      anno: 1898,
      prezzo: "12.00",
      scheda: { pagine: 240, lingua: "it" },
      sala: "A",
      palchetto: "3",
    };
    const id = await chiama<number>(modulo, "salvaVolume", [ds.manager, dati]);
    if (typeof id === "string") return [id];
    const salvato = await ds.getRepository(Volume).findOneBy({ id } as never);
    if (!salvato) return ["salvaVolume non ha scritto la riga."];
    const riga = salvato as {
      titolo: string;
      version: number;
      collocazione: { sala: string; palchetto: string };
    };
    if (riga.titolo !== "Senilità" && riga.titolo !== "  Senilità  ") {
      errori.push("Il titolo salvato non torna in lettura.");
    }
    if (riga.version !== 1) errori.push("La versione iniziale deve essere 1.");
    if (riga.collocazione?.sala !== "A" || riga.collocazione?.palchetto !== "3") {
      errori.push("La collocazione embedded non è stata salvata.");
    }
    const versione = await chiama<number>(modulo, "aggiornaPrezzo", [
      ds.manager,
      id,
      "13.50",
    ]);
    if (typeof versione === "string") return [versione];
    if (versione !== 2) errori.push("Dopo l'aggiornamento la versione deve essere 2.");
    const archivio = await chiama(modulo, "archivia", [ds.manager, id]);
    if (typeof archivio === "string") return [archivio];
    const attivi = await chiama<string[]>(modulo, "titoliAttivi", [ds.manager]);
    if (typeof attivi === "string") return [attivi];
    if (attivi.includes("Senilità") || attivi.some((t) => t.includes("Senilità"))) {
      errori.push("titoliAttivi non deve mostrare il volume archiviato.");
    }
    const tutti = await chiama<string[]>(modulo, "titoliTutti", [ds.manager]);
    if (typeof tutti === "string") return [tutti];
    if (!tutti.some((t) => t.includes("Senilità"))) {
      errori.push("titoliTutti deve includere anche gli archiviati.");
    }
    const illecito = await chiama(modulo, "salvaVolume", [
      ds.manager,
      { ...dati, titolo: "Troppo antico", anno: 1200 },
    ]);
    if (typeof illecito !== "string") {
      errori.push("L'anno 1200 deve violare il CHECK.");
    }
    return errori;
  } finally {
    await ds.destroy();
  }
}

async function g3(modulo: Modulo, url: string, root: string): Promise<string[]> {
  const modello = require(path.join(root, "laboratorio/supporto/relazioni")) as {
    entita: Function[];
    Categoria: Function;
    Editore: Function;
    Autore: Function;
    Libro: Function;
  };
  const ds = new DataSource(opzioni(url, modello.entita));
  await ds.initialize();
  await ds.query(
    `ALTER TABLE categoria_closure ALTER COLUMN level SET DEFAULT 0`,
  );
  try {
    const albero = ds.getTreeRepository(modello.Categoria);
    const narrativa = await albero.save(
      albero.create({ nome: "Narrativa", livello: 0 }),
    );
    const giallo = await albero.save(
      albero.create({ nome: "Giallo", genitore: narrativa, livello: 1 }),
    );
    const noir = await albero.save(
      albero.create({ nome: "Noir", genitore: giallo, livello: 2 }),
    );
    const editore = await ds.getRepository(modello.Editore).save(
      ds.getRepository(modello.Editore).create({ nome: "Einaudi" }),
    );
    const calvino = await ds.getRepository(modello.Autore).save(
      ds.getRepository(modello.Autore).create({ nome: "Italo Calvino" }),
    );
    const eco = await ds.getRepository(modello.Autore).save(
      ds.getRepository(modello.Autore).create({ nome: "Umberto Eco" }),
    );
    const idLibro = await chiama<number>(modulo, "salvaLibro", [
      ds.manager,
      {
        titolo: "Il nome della rosa",
        isbn: "9780000000018",
        anno: 1980,
        prezzo: "18.00",
        editoreId: (editore as { id: number }).id,
        categoriaId: (giallo as { id: number }).id,
      },
    ]);
    if (typeof idLibro === "string") return [idLibro];
    const contributo = await chiama(modulo, "aggiungiContributo", [
      ds.manager,
      idLibro,
      (eco as { id: number }).id,
      "scritto",
    ]);
    if (typeof contributo === "string") return [contributo];
    await chiama(modulo, "aggiungiContributo", [
      ds.manager,
      idLibro,
      (calvino as { id: number }).id,
      "curato",
    ]);
    const nomi = await chiama<string[]>(modulo, "nomiAutori", [ds.manager, idLibro]);
    if (typeof nomi === "string") return [nomi];
    if (JSON.stringify(nomi) !== JSON.stringify(["Italo Calvino", "Umberto Eco"])) {
      return [
        "nomiAutori deve elencare i nomi in ordine alfabetico. Atteso Italo Calvino, Umberto Eco.",
      ];
    }
    const discendenti = await chiama<string[]>(modulo, "nomiDiscendenti", [
      ds.manager,
      (narrativa as { id: number }).id,
    ]);
    if (typeof discendenti === "string") return [discendenti];
    if (JSON.stringify(discendenti) !== JSON.stringify(["Giallo", "Noir"])) {
      return [
        "nomiDiscendenti parte da Narrativa e non include il nodo stesso. Atteso Giallo, Noir.",
      ];
    }
    void noir;
    return [];
  } finally {
    await ds.destroy();
  }
}

async function g4(modulo: Modulo, url: string, root: string): Promise<string[]> {
  const modello = require(path.join(root, "laboratorio/supporto/prestito")) as {
    entita: Function[];
    Copia: Function;
    Cliente: Function;
    Prestito: Function;
    Traccia: Function;
  };
  const ds = new DataSource(opzioni(url, modello.entita));
  await ds.initialize();
  try {
    await ds.query(`
      ALTER TABLE prestito
        ADD COLUMN copia_aperta int AS (IF(rientrato_il IS NULL, copia_id, NULL)) VIRTUAL,
        ADD UNIQUE KEY ux_copia_aperta (copia_aperta)
    `);
    const copia = await ds.getRepository(modello.Copia).save(
      ds.getRepository(modello.Copia).create({ inventario: "LAB-1" }),
    );
    const cliente = await ds.getRepository(modello.Cliente).save(
      ds.getRepository(modello.Cliente).create({ nome: "Ada" }),
    );
    const copiaId = (copia as { id: number }).id;
    const clienteId = (cliente as { id: number }).id;
    const esiti = await Promise.allSettled([
      modulo.presta,
      modulo.presta,
    ].map((fn) => (fn as Function)(ds, copiaId, clienteId)));
    const ok = esiti.filter((e) => e.status === "fulfilled").length;
    const ko = esiti.filter((e) => e.status === "rejected").length;
    if (esiti.some((e) => e.status === "rejected" && daCompletare((e as PromiseRejectedResult).reason))) {
      return ["La funzione presta è ancora da completare."];
    }
    if (ok !== 1 || ko !== 1) {
      return ["Due prestiti simultanei della stessa copia: uno solo deve riuscire."];
    }
    const aperti = await ds.getRepository(modello.Prestito).count({
      where: { rientratoIl: IsNull() } as never,
    });
    if (aperti !== 1) return ["Deve restare un solo prestito aperto."];
    const tracce = await ds.getRepository(modello.Traccia).count();
    if (tracce !== 1) {
      return [
        "La traccia deve essere una sola, scritta nella stessa transazione del prestito riuscito.",
      ];
    }
    const copia2 = await ds.getRepository(modello.Copia).save(
      ds.getRepository(modello.Copia).create({ inventario: "LAB-2" }),
    );
    const guasto = await chiama(modulo, "prestaPoiFallisce", [
      ds,
      (copia2 as { id: number }).id,
      clienteId,
    ]);
    if (typeof guasto !== "string") {
      return ["prestaPoiFallisce deve lanciare un errore dopo aver tentato la scrittura."];
    }
    const rimasti = await ds.getRepository(modello.Prestito).count({
      where: { copia: { id: (copia2 as { id: number }).id } } as never,
    });
    const tracceExtra = await ds.getRepository(modello.Traccia).count();
    if (rimasti !== 0 || tracceExtra !== 1) {
      return [
        "Il guasto ha lasciato dati: prestito e traccia devono annullarsi insieme.",
      ];
    }
    return [];
  } finally {
    await ds.destroy();
  }
}

async function g5(modulo: Modulo, url: string): Promise<string[]> {
  const Migrazione = modulo.MigrazionePrenotazione as
    | { new (): { up: (q: unknown) => Promise<void>; down: (q: unknown) => Promise<void> } }
    | undefined;
  if (!Migrazione) return ["Esporta la classe MigrazionePrenotazione."];
  const ds = creaSorgente(url, false);
  await ds.initialize();
  try {
    await ds.runMigrations();
    const migrazione = new Migrazione();
    const runner = ds.createQueryRunner();
    await runner.connect();
    try {
      await migrazione.up(runner);
    } catch (errore) {
      if (daCompletare(errore)) {
        return ["La migrazione è ancora da completare."];
      }
      return [`La migrazione up ha fallito: ${messaggio(errore)}`];
    }
    const colonne = await ds.query(
      `SELECT COLUMN_NAME AS nome FROM information_schema.columns
       WHERE table_schema = DATABASE() AND table_name = 'prenotazione'`,
    );
    const nomi = new Set(
      colonne.map((c: { nome?: string; NOME?: string }) =>
        String(c.nome ?? c.NOME).toLowerCase(),
      ),
    );
    for (const attesa of [
      "id",
      "copia_id",
      "cliente_id",
      "creata_il",
      "soddisfatta_il",
      "annullata_il",
    ]) {
      if (!nomi.has(attesa)) return [`Alla tabella prenotazione manca la colonna ${attesa}.`];
    }
    await ds.query(`
      INSERT INTO editore (nome, sigla, indirizzo_via, indirizzo_citta, indirizzo_cap)
      VALUES ('Editore Lab', 'LAB', 'Via 1', 'Roma', '00100')
    `);
    await ds.query(`INSERT INTO categoria (nome, livello) VALUES ('Narrativa', 0)`);
    await ds.query(
      `INSERT INTO categoria_closure (id_ancestor, id_descendant) SELECT id, id FROM categoria`,
    );
    await ds.query(`
      INSERT INTO libro (titolo, isbn, anno, prezzo, editore_id, categoria_id)
      VALUES ('Libro lab', '9780000000777', 1980, 10, 1, 1)
    `);
    await ds.query(`
      INSERT INTO copia (inventario, scaffale, libro_id, condizione)
      VALUES ('LAB-1', 'A1', 1, 2)
    `);
    await ds.query(`INSERT INTO cliente (nome, email) VALUES ('Ada', 'ada@aula.test')`);
    await ds.query(`
      INSERT INTO prestito (copia_id, cliente_id, iniziato_il, scadenza_il)
      VALUES (1, 1, now(), now() + INTERVAL 30 DAY)
    `);
    const id = await chiama<number>(modulo, "prenota", [ds, 1, 1]);
    if (typeof id === "string") return [id];
    if (typeof id !== "number") return ["prenota deve restituire l'id numerico."];
    const libera = await chiama<boolean>(modulo, "copiaDisponibile", [ds, 1]);
    if (typeof libera === "string") return [libera];
    if (libera !== false) {
      return ["La copia è in prestito: copiaDisponibile deve restituire false."];
    }
    const ripetuta = await chiama(modulo, "prenota", [ds, 1, 1]);
    if (typeof ripetuta !== "string") {
      return ["Lo stesso cliente non può prenotare due volte la stessa copia."];
    }
    await migrazione.down(runner);
    const ancora = await ds.query(
      `SELECT COUNT(*) AS n FROM information_schema.tables
       WHERE table_schema = DATABASE() AND table_name = 'prenotazione'`,
    );
    const rimaste = Number(ancora[0]?.n ?? ancora[0]?.N ?? 0);
    if (rimaste !== 0) return ["down deve eliminare la tabella prenotazione."];
    return [];
  } finally {
    if (ds.isInitialized) await ds.destroy();
  }
}

async function chiama<T>(
  modulo: Modulo,
  nome: string,
  argomenti: unknown[],
): Promise<T | string> {
  const fn = modulo[nome];
  if (typeof fn !== "function") return `Manca la funzione ${nome}.`;
  try {
    return (await fn(...argomenti)) as T;
  } catch (errore) {
    if (daCompletare(errore)) return `La funzione ${nome} è ancora da completare.`;
    return messaggio(errore);
  }
}

function daCompletare(errore: unknown): boolean {
  return errore instanceof Error && /da completare/i.test(errore.message);
}

function messaggio(errore: unknown): string {
  if (errore instanceof Error) return errore.message;
  return String(errore);
}

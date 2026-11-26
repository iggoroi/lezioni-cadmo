import { DataSource } from "typeorm";
import { Acquisto, Vendita } from "./entities/movimento";
import { Argomento } from "./entities/argomento";
import { Autore } from "./entities/autore";
import { Categoria } from "./entities/categoria";
import { Cliente } from "./entities/cliente";
import { Copia } from "./entities/copia";
import { Editore } from "./entities/editore";
import { Libro } from "./entities/libro";
import { LibroAutore, RuoloAutore } from "./entities/libro-autore";
import { Prenotazione } from "./entities/prenotazione";
import { Prestito } from "./entities/prestito";
import { ProfiloAutore } from "./entities/profilo-autore";
import { Tessera } from "./entities/tessera";
import { aggiornaAndamento } from "./servizi/report";

type Scheda = { pagine?: number; lingua?: string };

export async function semina(ds: DataSource): Promise<void> {
  const gia = await ds.getRepository(Editore).count();
  if (gia === 0) await inserisci(ds);
  await aggiornaAndamento(ds);
  await ds.query(`ANALYZE TABLE libro`);
}

async function inserisci(ds: DataSource): Promise<void> {
  const editori = new Map<string, Editore>();
  for (const riga of [
    ["Einaudi", "ein", "Via delle Magnolie 12", "Torino", "10121"],
    ["Adelphi", "ade", "Via del Torchio 4", "Milano", "20123"],
    ["Mondadori", "mon", "Corso Sempione 8", "Milano", "20154"],
    ["Sellerio", "sel", "Via Siracusa 18", "Palermo", "90141"],
    ["Bompiani", "bom", "Via Fara 28", "Milano", "20124"],
  ] as const) {
    const editore = ds.getRepository(Editore).create({
      nome: riga[0],
      sigla: riga[1],
      indirizzo: { via: riga[2], citta: riga[3], cap: riga[4] },
    });
    editori.set(riga[0], await ds.getRepository(Editore).save(editore));
  }

  const autori = new Map<string, Autore>();
  const biografie: Array<[string, string, number | null]> = [
    ["Alessandro Manzoni", "Romanziere milanese dell'Ottocento.", 1785],
    ["Italo Svevo", "Narratore triestino, pseudonimo di Ettore Schmitz.", 1861],
    ["Italo Calvino", "Narratore ligure, tra realismo e fiaba.", 1923],
    ["Cesare Pavese", "Narratore e poeta, legato alle Langhe.", 1908],
    ["Dino Buzzati", "Narratore e giornalista, il confine e l'attesa.", 1906],
    ["Carlo Levi", "Medico e scrittore, il confino in Lucania.", 1902],
    ["Primo Levi", "Chimico e testimone, la memoria del Lager.", 1919],
    ["Ignazio Silone", "Narratore abruzzese, i cafoni e il fascismo.", 1900],
    ["Leonardo Sciascia", "Narratore siciliano, inchiesta e potere.", 1921],
    ["Giuseppe Tomasi di Lampedusa", "Autore di un solo romanzo, uscito postumo.", 1896],
    ["Natalia Ginzburg", "Narratrice, la voce piana della famiglia.", 1916],
    ["Carlo Emilio Gadda", "Ingegnere e narratore, la lingua come materia.", 1893],
    ["Beppe Fenoglio", "Narratore delle Langhe e della guerra partigiana.", 1922],
    ["Elsa Morante", "Narratrice, la storia vista dal basso.", 1912],
    ["Umberto Eco", "Semiologo e narratore, il Medioevo come enigma.", 1932],
  ];
  for (const [nome, biografia, anno] of biografie) {
    const autore = await ds.getRepository(Autore).save(
      ds.getRepository(Autore).create({ nome }),
    );
    await ds.getRepository(ProfiloAutore).save(
      ds.getRepository(ProfiloAutore).create({
        biografia,
        annoNascita: anno,
        autore,
      }),
    );
    autori.set(nome, autore);
  }

  const albero = ds.getTreeRepository(Categoria);
  async function nodo(nome: string, genitore?: Categoria): Promise<Categoria> {
    const creato = albero.create({
      nome,
      genitore: genitore ?? null,
      livello: genitore ? genitore.livello + 1 : 0,
    });
    return albero.save(creato);
  }
  const narrativa = await nodo("Narrativa");
  const romanzo = await nodo("Romanzo", narrativa);
  const giallo = await nodo("Giallo", narrativa);
  const noir = await nodo("Noir", giallo);
  const fantastico = await nodo("Fantastico", narrativa);
  const saggistica = await nodo("Saggistica");
  const memoria = await nodo("Memoria", saggistica);
  const categorie = new Map<string, Categoria>([
    ["Romanzo", romanzo],
    ["Giallo", giallo],
    ["Noir", noir],
    ["Fantastico", fantastico],
    ["Memoria", memoria],
  ]);

  const nomiArgomento = ["Storico", "Resistenza", "Memoria", "Avventura", "Inchiesta"];
  const argomenti = new Map<string, Argomento>();
  for (const nome of nomiArgomento) {
    argomenti.set(
      nome,
      await ds.getRepository(Argomento).save(
        ds.getRepository(Argomento).create({ nome }),
      ),
    );
  }

  const schede: Array<{
    titolo: string;
    isbn: string;
    anno: number;
    prezzo: string;
    editore: string;
    categoria: string;
    autore: string;
    ruolo?: RuoloAutore;
    pagine: number;
    argomenti: string[];
  }> = [
    { titolo: "I promessi sposi", isbn: "9780000000001", anno: 1827, prezzo: "18.00", editore: "Einaudi", categoria: "Romanzo", autore: "Alessandro Manzoni", pagine: 720, argomenti: ["Storico"] },
    { titolo: "Senilità", isbn: "9780000000002", anno: 1898, prezzo: "12.00", editore: "Einaudi", categoria: "Romanzo", autore: "Italo Svevo", pagine: 240, argomenti: [] },
    { titolo: "La coscienza di Zeno", isbn: "9780000000003", anno: 1923, prezzo: "14.50", editore: "Einaudi", categoria: "Romanzo", autore: "Italo Svevo", pagine: 480, argomenti: [] },
    { titolo: "Il sentiero dei nidi di ragno", isbn: "9780000000004", anno: 1947, prezzo: "13.00", editore: "Mondadori", categoria: "Romanzo", autore: "Italo Calvino", pagine: 180, argomenti: ["Resistenza"] },
    { titolo: "Il visconte dimezzato", isbn: "9780000000005", anno: 1952, prezzo: "11.00", editore: "Einaudi", categoria: "Fantastico", autore: "Italo Calvino", pagine: 96, argomenti: ["Avventura"] },
    { titolo: "Il barone rampante", isbn: "9780000000006", anno: 1957, prezzo: "15.00", editore: "Einaudi", categoria: "Fantastico", autore: "Italo Calvino", pagine: 320, argomenti: ["Avventura"] },
    { titolo: "La luna e i falò", isbn: "9780000000007", anno: 1950, prezzo: "13.50", editore: "Einaudi", categoria: "Romanzo", autore: "Cesare Pavese", pagine: 210, argomenti: [] },
    { titolo: "Il deserto dei tartari", isbn: "9780000000008", anno: 1940, prezzo: "14.00", editore: "Mondadori", categoria: "Fantastico", autore: "Dino Buzzati", pagine: 260, argomenti: [] },
    { titolo: "Cristo si è fermato a Eboli", isbn: "9780000000009", anno: 1945, prezzo: "16.00", editore: "Einaudi", categoria: "Memoria", autore: "Carlo Levi", pagine: 280, argomenti: ["Memoria"] },
    { titolo: "Se questo è un uomo", isbn: "9780000000010", anno: 1947, prezzo: "14.00", editore: "Einaudi", categoria: "Memoria", autore: "Primo Levi", pagine: 220, argomenti: ["Memoria"] },
    { titolo: "Fontamara", isbn: "9780000000011", anno: 1933, prezzo: "12.50", editore: "Mondadori", categoria: "Romanzo", autore: "Ignazio Silone", pagine: 240, argomenti: ["Storico"] },
    { titolo: "Il giorno della civetta", isbn: "9780000000012", anno: 1961, prezzo: "12.00", editore: "Sellerio", categoria: "Noir", autore: "Leonardo Sciascia", pagine: 140, argomenti: ["Inchiesta"] },
    { titolo: "Il Gattopardo", isbn: "9780000000013", anno: 1958, prezzo: "16.50", editore: "Adelphi", categoria: "Romanzo", autore: "Giuseppe Tomasi di Lampedusa", pagine: 400, argomenti: ["Storico"] },
    { titolo: "Lessico famigliare", isbn: "9780000000014", anno: 1963, prezzo: "13.00", editore: "Einaudi", categoria: "Memoria", autore: "Natalia Ginzburg", pagine: 220, argomenti: ["Memoria"] },
    { titolo: "Quer pasticciaccio brutto de via Merulana", isbn: "9780000000015", anno: 1957, prezzo: "18.50", editore: "Adelphi", categoria: "Giallo", autore: "Carlo Emilio Gadda", pagine: 380, argomenti: ["Inchiesta"] },
    { titolo: "Una questione privata", isbn: "9780000000016", anno: 1963, prezzo: "12.00", editore: "Einaudi", categoria: "Romanzo", autore: "Beppe Fenoglio", pagine: 180, argomenti: ["Resistenza"] },
    { titolo: "La storia", isbn: "9780000000017", anno: 1974, prezzo: "20.00", editore: "Einaudi", categoria: "Romanzo", autore: "Elsa Morante", pagine: 760, argomenti: ["Storico"] },
    { titolo: "Il nome della rosa", isbn: "9780000000018", anno: 1980, prezzo: "18.00", editore: "Bompiani", categoria: "Giallo", autore: "Umberto Eco", pagine: 540, argomenti: ["Storico", "Inchiesta"] },
  ];

  const libri = new Map<string, Libro>();
  for (const scheda of schede) {
    const editore = editori.get(scheda.editore) ?? editori.get("Einaudi")!;
    const libro = ds.getRepository(Libro).create({
      titolo: scheda.titolo,
      isbn: scheda.isbn,
      anno: scheda.anno,
      prezzo: scheda.prezzo,
      scheda: { pagine: scheda.pagine, lingua: "it" } satisfies Scheda,
      diario: "",
      editore,
      categoria: categorie.get(scheda.categoria)!,
      argomenti: scheda.argomenti.map((nome) => argomenti.get(nome)!),
    });
    const salvato = await ds.getRepository(Libro).save(libro);
    const autore = autori.get(scheda.autore)!;
    await ds.getRepository(LibroAutore).save(
      ds.getRepository(LibroAutore).create({
        libro: salvato,
        autore,
        ruolo: scheda.ruolo ?? RuoloAutore.Scritto,
      }),
    );
    libri.set(scheda.titolo, salvato);
  }

  const clienti: Cliente[] = [];
  const anagrafica = [
    ["Chiara Neri", "chiara.neri@aula.test"],
    ["Marco Riva", "marco.riva@aula.test"],
    ["Lucia Greco", "lucia.greco@aula.test"],
    ["Davide Costa", "davide.costa@aula.test"],
    ["Sara Bellini", "sara.bellini@aula.test"],
  ];
  for (const [indice, [nome, email]] of anagrafica.entries()) {
    const cliente = await ds.getRepository(Cliente).save(
      ds.getRepository(Cliente).create({ nome, email }),
    );
    await ds.getRepository(Tessera).save(
      ds.getRepository(Tessera).create({
        codice: `TES-${1001 + indice}`,
        attiva: true,
        cliente,
      }),
    );
    clienti.push(cliente);
  }

  let n = 1001;
  const copie: Copia[] = [];
  for (const libro of libri.values()) {
    const quante = libro.titolo === "Il nome della rosa" || libro.titolo === "Fontamara" ? 2 : 1;
    for (let i = 0; i < quante; i += 1) {
      const condizione = libro.anno < 1950 ? 3 : i === 0 ? 2 : 1;
      copie.push(
        await ds.getRepository(Copia).save(
          ds.getRepository(Copia).create({
            inventario: `CAD-${n}`,
            scaffale: n % 2 === 0 ? "A2" : "B1",
            condizione,
            libro,
          }),
        ),
      );
      n += 1;
    }
  }

  const prima = copie[0];
  const ottava = copie[7];
  const aperto = ds.getRepository(Prestito).create({
    copia: prima,
    cliente: clienti[0],
    iniziatoIl: giorniFa(10),
    note: "",
  });
  await ds.getRepository(Prestito).save(aperto);
  const chiuso = ds.getRepository(Prestito).create({
    copia: ottava,
    cliente: clienti[1],
    iniziatoIl: giorniFa(40),
    rientratoIl: giorniFa(2),
    note: "Rientro in buono stato",
  });
  await ds.getRepository(Prestito).save(chiuso);

  await ds.getRepository(Prenotazione).save(
    ds.getRepository(Prenotazione).create({
      copia: prima,
      cliente: clienti[2],
    }),
  );

  await ds.getRepository(Vendita).save(
    ds.getRepository(Vendita).create({
      importo: "18.00",
      descrizione: "Vendita al banco",
      copia: copie[copie.length - 1],
    }),
  );
  await ds.getRepository(Acquisto).save(
    ds.getRepository(Acquisto).create({
      importo: "120.00",
      descrizione: "Rifornimento di ottobre",
      editore: editori.get("Einaudi")!,
    }),
  );

}

function giorniFa(n: number): Date {
  const data = new Date();
  data.setDate(data.getDate() - n);
  return data;
}

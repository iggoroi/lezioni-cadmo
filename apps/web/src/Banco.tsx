import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ErroreApi } from "./api";

type Libro = {
  id: number;
  titolo: string;
  anno: number;
  prezzo: string;
  numeroCopie: number;
  editore: string;
  categoria: string;
};

type Cliente = { id: number; nome: string; tessera: string };
type Scheda = {
  id: number;
  titolo: string;
  isbn: string;
  anno: number;
  prezzo: string;
  scheda: { pagine?: number; lingua?: string };
  diario: string;
  editore: { nome: string; sigla: string; indirizzo: { via: string; citta: string; cap: string } };
  categoria: string;
  contributi: { ruolo: string; autore: string }[];
  argomenti: string[];
  copie: { id: number; inventario: string; scaffale: string; condizione: number; inPrestito: boolean }[];
  antico: boolean;
  numeroCopie: number;
};
type Prestito = {
  id: number;
  protocollo: number;
  inventario: string;
  titolo: string;
  cliente: string;
  scaduto: boolean;
};
type Andamento = { categoria: string; prestiti: number };
type Traccia = { id: number; entita: string; entitaId: string; azione: string };

export function Banco() {
  const [q, setQ] = useState("");
  const [libri, setLibri] = useState<Libro[]>([]);
  const [prestiti, setPrestiti] = useState<Prestito[]>([]);
  const [andamento, setAndamento] = useState<Andamento[]>([]);
  const [tracce, setTracce] = useState<Traccia[]>([]);
  const [demo, setDemo] = useState("");

  function ricarica(testo = q) {
    api<Libro[]>(`/api/banco/catalogo?q=${encodeURIComponent(testo)}`).then(setLibri);
    api<Prestito[]>("/api/banco/prestiti").then(setPrestiti);
    api<Andamento[]>("/api/banco/andamento").then(setAndamento);
    api<Traccia[]>("/api/banco/traccia").then(setTracce);
  }

  useEffect(() => {
    ricarica("");
  }, []);

  return (
    <div className="pagina" style={{ maxWidth: 1100 }}>
      <p className="kicker">Banco</p>
      <h2>Catalogo</h2>
      <form
        className="form"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          ricarica(q);
        }}
      >
        <label htmlFor="q">Cerca per titolo</label>
        <input id="q" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="bottone" type="submit">
          Cerca
        </button>
      </form>
      <div>
        {libri.map((libro) => (
          <Link className="libro-riga" key={libro.id} to={`/banco/${libro.id}`}>
            <span>
              <strong>{libro.titolo}</strong>
              <br />
              <small>
                {libro.editore} · {libro.categoria} · {libro.anno}
              </small>
            </span>
            <span>{libro.prezzo} €</span>
          </Link>
        ))}
      </div>
      <h3>Prestiti aperti</h3>
      {prestiti.map((p) => (
        <div className="riga" key={p.id}>
          <span>
            {p.titolo} · {p.inventario} · {p.cliente}
            {p.scaduto ? " · scaduto" : ""}
          </span>
          <button
            className="bottone secondario"
            type="button"
            onClick={async () => {
              await api("/api/banco/rientri", {
                method: "POST",
                body: JSON.stringify({ prestitoId: p.id }),
              });
              ricarica();
            }}
          >
            Rientro
          </button>
        </div>
      ))}
      <h3>Andamento per categoria</h3>
      <button
        className="bottone secondario"
        type="button"
        onClick={async () => setAndamento(await api("/api/banco/andamento/aggiorna", { method: "POST" }))}
      >
        Aggiorna il riepilogo
      </button>
      <table className="tabella">
        <tbody>
          {andamento.map((r) => (
            <tr key={r.categoria}>
              <td>{r.categoria}</td>
              <td>{r.prestiti}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Audit</h3>
      <ul>
        {tracce.slice(0, 8).map((t) => (
          <li key={t.id}>
            {t.azione} · {t.entita} {t.entitaId}
          </li>
        ))}
      </ul>
      <h3>Dimostrazioni</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          className="bottone secondario"
          type="button"
          onClick={async () => setDemo(JSON.stringify(await api("/api/banco/dimostrazioni/ciclo", { method: "POST" }), null, 2))}
        >
          Ciclo di vita di un libro
        </button>
        <button
          className="bottone secondario"
          type="button"
          onClick={async () =>
            setDemo(
              JSON.stringify(
                await api("/api/banco/dimostrazioni/silenzioso", {
                  method: "POST",
                  body: JSON.stringify({ libroId: libri[0]?.id }),
                }),
                null,
                2,
              ),
            )
          }
        >
          Update senza listener
        </button>
        <button
          className="bottone secondario"
          type="button"
          onClick={async () =>
            setDemo(JSON.stringify(await api("/api/banco/dimostrazioni/scritture", { method: "POST" }), null, 2))
          }
        >
          Insert, update, delete, rollback
        </button>
      </div>
      {demo ? <pre className="esito">{demo}</pre> : null}
    </div>
  );
}

export function SchedaLibro() {
  const { id } = useParams();
  const [scheda, setScheda] = useState<Scheda | null>(null);
  const [clienti, setClienti] = useState<Cliente[]>([]);
  const [clienteId, setClienteId] = useState<number | "">("");
  const [messaggio, setMessaggio] = useState("");

  function ricarica() {
    api<Scheda>(`/api/banco/libri/${id}`).then(setScheda);
  }

  useEffect(() => {
    ricarica();
    api<Cliente[]>("/api/banco/clienti").then((lista) => {
      setClienti(lista);
      if (lista[0]) setClienteId(lista[0].id);
    });
  }, [id]);

  if (!scheda) return <div className="pagina">Apro la scheda.</div>;

  async function agisci(percorso: string, corpo: unknown) {
    setMessaggio("");
    try {
      await api(percorso, { method: "POST", body: JSON.stringify(corpo) });
      ricarica();
    } catch (e) {
      setMessaggio(e instanceof ErroreApi ? e.message : "Operazione non riuscita");
    }
  }

  return (
    <div className="pagina">
      <p className="kicker">
        <Link to="/banco">Banco</Link> · {scheda.categoria}
        {scheda.antico ? " · anteriore al 1900" : ""}
      </p>
      <div className="scheda-testa">
        <h2>{scheda.titolo}</h2>
        <p>
          {scheda.prezzo} €
          <br />
          {scheda.isbn}
        </p>
      </div>
      <p>
        {scheda.editore.nome} ({scheda.editore.sigla}), {scheda.editore.indirizzo.citta}.{" "}
        {scheda.contributi.map((c) => `${c.autore} (${c.ruolo})`).join(", ")}.
      </p>
      <p>{scheda.argomenti.join(" · ")}</p>
      <p className="meta">
        {scheda.scheda.pagine ?? "?"} pagine · {scheda.numeroCopie} copie a sistema
      </p>
      {messaggio ? <p className="errore-testo">{messaggio}</p> : null}
      <label htmlFor="cliente">Cliente</label>
      <select
        id="cliente"
        value={clienteId}
        onChange={(e) => setClienteId(Number(e.target.value))}
      >
        {clienti.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nome} · {c.tessera}
          </option>
        ))}
      </select>
      <h3>Copie</h3>
      {scheda.copie.map((copia) => (
        <div className="copia-riga" key={copia.id}>
          <span>
            {copia.inventario} · scaffale {copia.scaffale} · condizione {copia.condizione}
            {copia.inPrestito ? " · in prestito" : " · disponibile"}
          </span>
          {copia.inPrestito ? (
            <button
              className="bottone secondario"
              type="button"
              onClick={() => agisci("/api/banco/prenotazioni", { copiaId: copia.id, clienteId })}
            >
              Prenota
            </button>
          ) : (
            <button
              className="bottone"
              type="button"
              onClick={() => agisci("/api/banco/prestiti", { copiaId: copia.id, clienteId })}
            >
              Presta
            </button>
          )}
        </div>
      ))}
      {scheda.diario ? (
        <>
          <h3>Diario dell'entità</h3>
          <pre className="esito">{scheda.diario}</pre>
        </>
      ) : null}
    </div>
  );
}

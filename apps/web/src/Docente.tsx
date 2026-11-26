import { FormEvent, useEffect, useState } from "react";
import { api, ErroreApi } from "./api";

type Profilo = { id: number; nome: string; superate: number };
type Aula = { nome: string; lezioneId: string; esercizioId: string | null; esito: string };

export function Docente() {
  const [dentro, setDentro] = useState(false);
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState("");
  const [profili, setProfili] = useState<Profilo[]>([]);
  const [aula, setAula] = useState<Aula[]>([]);
  const [soluzione, setSoluzione] = useState("");
  const [validate, setValidate] = useState("");

  async function ricarica() {
    const stato = await api<{ dentro: boolean }>("/api/docente/stato");
    setDentro(stato.dentro);
    if (!stato.dentro) return;
    setProfili(await api<Profilo[]>("/api/docente/profili"));
    setAula(await api<Aula[]>("/api/docente/aula"));
  }

  useEffect(() => {
    ricarica().catch(() => setDentro(false));
  }, []);

  async function entra(evento: FormEvent) {
    evento.preventDefault();
    setErrore("");
    try {
      await api("/api/docente/entra", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      await ricarica();
    } catch (e) {
      setErrore(e instanceof ErroreApi ? e.message : "Accesso non riuscito");
    }
  }

  if (!dentro) {
    return (
      <div className="pagina">
        <p className="kicker">Docente</p>
        <h2>Accesso</h2>
        <form className="form" onSubmit={entra}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errore ? <p className="errore-testo">{errore}</p> : null}
          <button className="bottone" type="submit">
            Entra
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="pagina">
      <p className="kicker">Docente</p>
      <h2>La postazione</h2>
      <table className="tabella">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Lezioni</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {profili.map((p) => (
            <tr key={p.id}>
              <td>{p.nome}</td>
              <td>{p.superate}</td>
              <td>
                <button
                  className="bottone secondario"
                  type="button"
                  onClick={async () => {
                    await api(`/api/docente/profili/${p.id}`, { method: "DELETE" });
                    ricarica();
                  }}
                >
                  Azzera
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Progressi arrivati dall'aula</h3>
      {aula.length === 0 ? <p>Nessun invio ancora.</p> : null}
      <ul>
        {aula.map((r, i) => (
          <li key={`${r.nome}-${r.lezioneId}-${i}`}>
            {r.nome} · {r.lezioneId} · {r.esito}
          </li>
        ))}
      </ul>
      <h3>Soluzioni</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["ts-scheda", "g1-libro", "g2-volume", "g3-relazioni", "g4-prestito", "g5-prenotazione"].map((id) => (
          <button
            key={id}
            className="bottone secondario"
            type="button"
            onClick={async () => {
              const risposta = await fetch(`/api/docente/soluzioni/${id}`);
              setSoluzione(await risposta.text());
            }}
          >
            {id}
          </button>
        ))}
      </div>
      {soluzione ? <pre className="esito">{soluzione}</pre> : null}
      <h3>VALIDATE che fallisce</h3>
      <button
        className="bottone"
        type="button"
        onClick={async () => {
          setValidate("Eseguo la dimostrazione su un database a parte.");
          const corpo = await api<{ fallita: string; ripresa: string }>("/api/docente/validate", {
            method: "POST",
          });
          setValidate(`${corpo.fallita}\n\n${corpo.ripresa}`);
        }}
      >
        Prova il fallimento
      </button>
      {validate ? <pre className="esito">{validate}</pre> : null}
    </div>
  );
}

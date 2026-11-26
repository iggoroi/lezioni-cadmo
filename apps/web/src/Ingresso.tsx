import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ErroreApi } from "./api";

export function Ingresso() {
  const [nome, setNome] = useState("");
  const [errore, setErrore] = useState("");
  const navigate = useNavigate();

  async function entra(evento: FormEvent) {
    evento.preventDefault();
    setErrore("");
    try {
      await api("/api/profili", { method: "POST", body: JSON.stringify({ nome }) });
      navigate("/oggi");
    } catch (e) {
      setErrore(e instanceof ErroreApi ? e.message : "Non riesco a creare il profilo.");
    }
  }

  return (
    <div className="ingresso">
      <section className="ingresso-testo">
        <p className="kicker">TypeScript, poi TypeORM</p>
        <h1>Cadmo</h1>
        <p className="lede">
          Un preludio di TypeScript, poi cinque giornate. Dal tipo alla migrazione, su una libreria sola.
        </p>
      </section>
      <section className="ingresso-form">
        <h2>Entra in aula</h2>
        <p>Il nome resta su questa postazione, insieme ai tuoi progressi.</p>
        <form className="form" onSubmit={entra}>
          <label htmlFor="nome">Nome e cognome</label>
          <input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            autoComplete="name"
            required
          />
          {errore ? <p className="errore-testo">{errore}</p> : null}
          <button className="bottone" type="submit">
            Apri il corso
          </button>
        </form>
        <p className="link-docente">
          <Link to="/docente">Sono il docente</Link>
        </p>
      </section>
    </div>
  );
}

import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";

type Voce = {
  id: string;
  giorno: number;
  titolo: string;
  minuti: number;
  esercizio: string | null;
  stato: string;
};

type Scaletta = {
  minuti: number;
  titolo: string;
  lezione: string | null;
  tipo: string;
};

type Oggi = {
  profilo: { nome: string };
  giorno: number;
  lezioneCorrente: string | null;
  fatte: number;
  totali: number;
  scaletta: Scaletta[];
  lezioni: Voce[];
  consegne: { esercizioId: string; esito: string; output: string; tentativo: number }[];
  ripasso: {
    giorno: number;
    domande: { id: string; testo: string; scelte: string[] }[];
    esito: { punteggio: number; su: number } | null;
  } | null;
};

export function Oggi() {
  const [dati, setDati] = useState<Oggi | null>(null);
  const [risposte, setRisposte] = useState<Record<string, number>>({});
  const [esito, setEsito] = useState<{ punteggio: number; su: number } | null>(null);

  function ricarica() {
    api<Oggi>("/api/oggi").then((corpo) => {
      setDati(corpo);
      setEsito(corpo.ripasso?.esito ?? null);
    });
  }

  useEffect(() => {
    ricarica();
  }, []);

  if (!dati) return <div className="pagina">Carico la giornata.</div>;

  async function inviaRipasso(evento: FormEvent) {
    evento.preventDefault();
    if (!dati?.ripasso) return;
    const corpo = await api<{ punteggio: number; su: number }>("/api/ripasso", {
      method: "POST",
      body: JSON.stringify({ giorno: dati.ripasso.giorno, risposte }),
    });
    setEsito(corpo);
  }

  return (
    <div className="pagina">
      <p className="kicker">{dati.giorno === 0 ? "TypeScript" : `Giorno ${dati.giorno}`}</p>
      <h2>{dati.profilo.nome}</h2>
      <p className="meta">
        {dati.fatte} lezioni su {dati.totali}.{" "}
        {dati.lezioneCorrente ? (
          <Link to={`/lezione/${dati.lezioneCorrente}`}>Continua da dove eri</Link>
        ) : (
          "Il percorso è completo."
        )}
      </p>
      <h3>Scaletta di oggi</h3>
      <ul className="scaletta">
        {dati.scaletta.map((voce) => (
          <li key={voce.titolo}>
            <span>{voce.minuti} min</span>
            <span>
              {voce.lezione ? <Link to={`/lezione/${voce.lezione}`}>{voce.titolo}</Link> : voce.titolo}
            </span>
          </li>
        ))}
      </ul>
      {dati.ripasso ? (
        <form onSubmit={inviaRipasso}>
          <h3>{dati.giorno === 1 ? "Check di TypeScript" : "Check di ieri"}</h3>
          {dati.ripasso.domande.map((domanda, indice) => (
            <fieldset key={domanda.id}>
              <legend>
                {indice + 1}. {domanda.testo}
              </legend>
              {domanda.scelte.map((scelta, i) => (
                <label key={scelta} style={{ display: "block" }}>
                  <input
                    type="radio"
                    name={domanda.id}
                    checked={risposte[domanda.id] === i}
                    onChange={() => setRisposte({ ...risposte, [domanda.id]: i })}
                  />{" "}
                  {scelta}
                </label>
              ))}
            </fieldset>
          ))}
          <button className="bottone" type="submit">
            Segna il ripasso
          </button>
          {esito ? (
            <p>
              {esito.punteggio} su {esito.su}
            </p>
          ) : null}
        </form>
      ) : null}
      <h3>Verifiche recenti</h3>
      {dati.consegne.length === 0 ? <p>Nessuna verifica ancora.</p> : null}
      <ul>
        {dati.consegne.map((c) => (
          <li key={`${c.esercizioId}-${c.tentativo}`}>
            <strong>{c.esercizioId}</strong> · tentativo {c.tentativo} · {c.esito}
            <pre className="esito">{c.output}</pre>
          </li>
        ))}
      </ul>
    </div>
  );
}

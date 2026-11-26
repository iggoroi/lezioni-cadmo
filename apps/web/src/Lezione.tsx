import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, ErroreApi } from "./api";
import { RicaricaProgresso } from "./Cornice";
import { Inline, Inlines, Paragrafi } from "./Inline";

type Blocco =
  | { tipo: "titolo"; livello: 2 | 3; testo: string }
  | { tipo: "paragrafo"; inline: Inline[] }
  | { tipo: "elenco"; voci: Inline[][] }
  | { tipo: "richiamo"; variante: string; paragrafi: Inline[][] }
  | { tipo: "codice"; linguaggio: string; codice: string }
  | { tipo: "snippet"; file: string; id: string; codice: string }
  | { tipo: "esercizio"; id: string; paragrafi: Inline[][] };

type Lezione = {
  id: string;
  titolo: string;
  minuti: number;
  giorno: number;
  esercizio: string | null;
  obiettivi: string[];
  blocchi: Blocco[];
};

const ETICHETTE: Record<string, string> = {
  attenzione: "Attenzione",
  errore: "Errore tipico",
  database: "Sul database",
  ricorda: "Da ricordare",
};

export function Lezione() {
  const { id } = useParams();
  const [lezione, setLezione] = useState<Lezione | null>(null);
  const [toast, setToast] = useState("");
  const [esito, setEsito] = useState<{ ok: boolean; testo: string } | null>(null);
  const [occupato, setOccupato] = useState(false);
  const [segnata, setSegnata] = useState(false);
  const ricarica = useContext(RicaricaProgresso);

  useEffect(() => {
    if (!id) return;
    api<Lezione>(`/api/lezioni/${id}`).then(setLezione);
    setEsito(null);
    setSegnata(false);
  }, [id]);

  async function copia(testo: string) {
    try {
      await navigator.clipboard.writeText(testo);
      setToast("Copiato");
    } catch {
      setToast("Copia non riuscita");
    }
    setTimeout(() => setToast(""), 1600);
  }

  if (!lezione) return <div className="pagina">Apro la lezione.</div>;

  return (
    <article className="pagina">
      <p className="kicker">
        {lezione.giorno === 0 ? "TypeScript" : `Giorno ${lezione.giorno}`} · {lezione.minuti} minuti
      </p>
      <h2>{lezione.titolo}</h2>
      <ul className="obiettivi lettura">
        {lezione.obiettivi.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
      {lezione.blocchi.map((blocco, i) => {
        if (blocco.tipo === "titolo") {
          return blocco.livello === 2 ? (
            <h3 key={i}>{blocco.testo}</h3>
          ) : (
            <h4 key={i}>{blocco.testo}</h4>
          );
        }
        if (blocco.tipo === "paragrafo") {
          return (
            <p className="lettura" key={i}>
              <Inlines parti={blocco.inline} />
            </p>
          );
        }
        if (blocco.tipo === "elenco") {
          return (
            <ul className="lettura" key={i}>
              {blocco.voci.map((voce, j) => (
                <li key={j}>
                  <Inlines parti={voce} />
                </li>
              ))}
            </ul>
          );
        }
        if (blocco.tipo === "richiamo") {
          return (
            <aside key={i} className={`richiamo ${blocco.variante}`}>
              <strong className="etichetta">{ETICHETTE[blocco.variante] ?? blocco.variante}</strong>
              <Paragrafi paragrafi={blocco.paragrafi} />
            </aside>
          );
        }
        if (blocco.tipo === "codice" || blocco.tipo === "snippet") {
          const codice = blocco.codice;
          return (
            <div key={i} className={blocco.tipo === "snippet" ? "snippet" : "codice"}>
              <div className={blocco.tipo === "snippet" ? "snippet-barra" : "codice-barra"}>
                <span>{blocco.tipo === "snippet" ? blocco.file : blocco.linguaggio}</span>
                <button className="copia" type="button" onClick={() => copia(codice)}>
                  Copia
                </button>
              </div>
              <pre>
                <code>{codice}</code>
              </pre>
            </div>
          );
        }
        return (
          <section key={i} className="esercizio">
            <h3>Verifica</h3>
            <Paragrafi paragrafi={blocco.paragrafi} />
            <button
              className="bottone"
              type="button"
              disabled={occupato}
              onClick={async () => {
                setOccupato(true);
                setEsito(null);
                try {
                  const corpo = await api<{ ok: boolean; messaggi: string[]; aula: string }>(
                    `/api/verifiche/${blocco.id}`,
                    { method: "POST" },
                  );
                  const extra =
                    corpo.aula === "inviato"
                      ? "\nProgresso inviato al docente."
                      : corpo.aula === "non inviato"
                        ? "\nIl progresso è salvo qui. L'aula del docente non ha risposto."
                        : "";
                  setEsito({
                    ok: corpo.ok,
                    testo: (corpo.messaggi.join("\n") || "Verifica superata.") + extra,
                  });
                  await ricarica();
                } catch (e) {
                  setEsito({
                    ok: false,
                    testo: e instanceof ErroreApi ? e.message : "Verifica interrotta.",
                  });
                } finally {
                  setOccupato(false);
                }
              }}
            >
              {occupato ? "Verifica in corso" : "Verifica esercizio"}
            </button>
            {esito ? <pre className={esito.ok ? "esito ok" : "esito ko"}>{esito.testo}</pre> : null}
          </section>
        );
      })}
      {!lezione.esercizio ? (
        <button
          className="bottone verde"
          type="button"
          disabled={segnata}
          onClick={async () => {
            try {
              await api(`/api/progresso/${lezione.id}`, { method: "POST" });
              setSegnata(true);
              setToast("Lezione segnata");
              await ricarica();
            } catch (e) {
              setToast(e instanceof ErroreApi ? e.message : "Non riesco a segnare la lezione");
            }
            setTimeout(() => setToast(""), 2400);
          }}
        >
          {segnata ? "Svolta" : "Segna come svolta"}
        </button>
      ) : null}
      {toast ? <div className="toast">{toast}</div> : null}
    </article>
  );
}

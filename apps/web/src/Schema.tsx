import { useEffect, useState } from "react";
import { api } from "./api";

type Nodo = { id: string; titolo: string; giorno: number; x: number; y: number; nota: string };
type Arco = { da: string; a: string; giorno: number; etichetta: string };
type SchemaDati = { nodi: Nodo[]; archi: Arco[] };

export function Schema() {
  const [dati, setDati] = useState<SchemaDati | null>(null);
  const [giorno, setGiorno] = useState(5);
  useEffect(() => {
    api<SchemaDati>("/api/schema").then(setDati);
  }, []);
  if (!dati) return <div className="pagina">Disegno lo schema.</div>;
  const perId = new Map(dati.nodi.map((n) => [n.id, n]));
  return (
    <div className="pagina" style={{ maxWidth: 1100 }}>
      <p className="kicker">Modello</p>
      <h2>La libreria, giorno per giorno</h2>
      <div className="schema-comandi">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            className="bottone secondario"
            type="button"
            aria-pressed={giorno === n}
            onClick={() => setGiorno(n)}
          >
            Giorno {n}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 980 640" role="img" aria-label="Schema della libreria">
        {dati.archi.map((arco) => {
          const da = perId.get(arco.da);
          const a = perId.get(arco.a);
          if (!da || !a) return null;
          const acceso = arco.giorno <= giorno && da.giorno <= giorno && a.giorno <= giorno;
          return (
            <line
              key={`${arco.da}-${arco.a}-${arco.etichetta}`}
              x1={da.x + 70}
              y1={da.y + 28}
              x2={a.x + 70}
              y2={a.y + 28}
              className={acceso ? "arco acceso" : "arco"}
              strokeWidth="1.4"
            />
          );
        })}
        {dati.nodi.map((nodo) => {
          const acceso = nodo.giorno <= giorno;
          return (
            <g key={nodo.id} opacity={acceso ? 1 : 0.28}>
              <rect className={acceso ? "nodo acceso" : "nodo"} x={nodo.x} y={nodo.y} width="150" height="56" rx="2" />
              <text className="schema-etichetta" x={nodo.x + 12} y={nodo.y + 24}>
                {nodo.titolo}
              </text>
              <text className="schema-nota" x={nodo.x + 12} y={nodo.y + 42}>
                {nodo.nota} · giorno {nodo.giorno}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

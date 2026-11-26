import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";

type Voce = { nome: string; lezione: string; riga: string };

export function Mappa() {
  const [voci, setVoci] = useState<Voce[]>([]);
  const [filtro, setFiltro] = useState("");
  useEffect(() => {
    api<Voce[]>("/api/mappa").then(setVoci);
  }, []);
  const visibili = voci.filter((v) =>
    (v.nome + v.riga).toLowerCase().includes(filtro.toLowerCase()),
  );
  return (
    <div className="pagina">
      <p className="kicker">Indice</p>
      <h2>Decoratori</h2>
      <input
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        placeholder="Cerca un decoratore"
        aria-label="Cerca un decoratore"
      />
      <div>
        {visibili.map((voce) => (
          <div className="mappa-riga" key={voce.nome}>
            <Link to={`/lezione/${voce.lezione}`}>{voce.nome}</Link>
            <span>{voce.riga}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

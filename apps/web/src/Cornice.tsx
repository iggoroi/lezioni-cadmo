import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { createContext, useCallback, useEffect, useState } from "react";
import { api } from "./api";

export const RicaricaProgresso = createContext<() => Promise<void>>(async () => {});

type LezioneVoce = {
  id: string;
  giorno: number;
  titolo: string;
  stato: string;
};

type Oggi = {
  profilo: { nome: string };
  lezioni: LezioneVoce[];
};

export function Cornice() {
  const [oggi, setOggi] = useState<Oggi | null>(null);
  const navigate = useNavigate();
  const ricarica = useCallback(() => {
    return api<Oggi>("/api/oggi")
      .then(setOggi)
      .catch(() => setOggi(null));
  }, []);

  useEffect(() => {
    void ricarica();
  }, [ricarica]);

  const giorni = [0, 1, 2, 3, 4, 5];
  return (
    <div className="cornice">
      <aside className="spina">
        <p className="marchio">Cadmo</p>
        <p className="sottotitolo">La libreria</p>
        <NavLink to="/oggi">Oggi</NavLink>
        {giorni.map((giorno) => {
          const voci = oggi?.lezioni.filter((l) => l.giorno === giorno) ?? [];
          const fatte = voci.filter((v) => v.stato === "superata").length;
          return (
            <section key={giorno} className="giorno-blocco">
              <div className="giorno-testa">
                <Anello fatte={fatte} totali={voci.length || 1} />
                <span>{giorno === 0 ? "TypeScript" : `Giorno ${giorno}`}</span>
              </div>
              <ul className="lezioni-giorno">
                {voci.map((voce) => (
                  <li key={voce.id}>
                    <NavLink
                      to={`/lezione/${voce.id}`}
                      className={({ isActive }) =>
                        [isActive ? "attivo" : "", voce.stato === "superata" ? "fatto" : ""]
                          .filter(Boolean)
                          .join(" ")
                      }
                    >
                      <span className="voce-stato" />
                      {voce.titolo}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <nav className="navigazione">
          <NavLink to="/mappa">Mappa</NavLink>
          <NavLink to="/schema">Schema</NavLink>
          <NavLink to="/banco">Banco</NavLink>
          <NavLink to="/docente">Docente</NavLink>
        </nav>
        <div className="profilo-spina">
          {oggi ? (
            <>
              <div>{oggi.profilo.nome}</div>
              <button
                className="link"
                onClick={async () => {
                  await api("/api/profili/esci", { method: "POST" });
                  navigate("/");
                }}
              >
                Cambia profilo
              </button>
            </>
          ) : (
            <NavLink to="/">Entra</NavLink>
          )}
        </div>
      </aside>
      <main className="principale">
        <RicaricaProgresso.Provider value={ricarica}>
          <Outlet />
        </RicaricaProgresso.Provider>
      </main>
    </div>
  );
}

function Anello({ fatte, totali }: { fatte: number; totali: number }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  const p = totali === 0 ? 0 : fatte / totali;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r={r} fill="none" stroke="#d9cbb6" strokeWidth="3" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="#1f4d3a"
        strokeWidth="3"
        strokeDasharray={`${c * p} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 18 18)"
      />
    </svg>
  );
}

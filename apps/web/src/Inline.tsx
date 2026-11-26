import { ReactNode } from "react";

export type Inline =
  | { tipo: "testo"; testo: string }
  | { tipo: "forte"; testo: string }
  | { tipo: "codice"; testo: string }
  | { tipo: "link"; testo: string; href: string };

export function Inlines({ parti }: { parti: Inline[] }) {
  return (
    <>
      {parti.map((parte, i) => {
        if (parte.tipo === "forte") return <strong key={i}>{parte.testo}</strong>;
        if (parte.tipo === "codice") return <code key={i}>{parte.testo}</code>;
        if (parte.tipo === "link")
          return (
            <a key={i} href={parte.href}>
              {parte.testo}
            </a>
          );
        return <span key={i}>{parte.testo}</span>;
      })}
    </>
  );
}

export function Paragrafi({
  paragrafi,
}: {
  paragrafi: Inline[][];
}): ReactNode {
  return paragrafi.map((p, i) => (
    <p key={i}>
      <Inlines parti={p} />
    </p>
  ));
}

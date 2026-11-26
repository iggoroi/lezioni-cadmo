import {
  Column,
  Entity,
  EntityManager,
  PrimaryGeneratedColumn,
} from "typeorm";

export class Collocazione {
  @Column({ type: "text" })
  sala!: string;

  @Column({ type: "text" })
  palchetto!: string;
}

@Entity({ name: "volume" })
export class Volume {
  @PrimaryGeneratedColumn()
  id!: number;

  // Servono: titolo varchar con indice, anno, prezzo decimal, scheda json,
  // collocazione con prefix "collocazione",
  // creatoIl, aggiornatoIl, archiviatoIl, version.
  // CHECK sull'anno (1450-2100) e indice su titolo.
}

type DatiVolume = {
  titolo: string;
  anno: number;
  prezzo: string;
  scheda: { pagine?: number; lingua?: string };
  sala: string;
  palchetto: string;
};

export async function salvaVolume(
  _manager: EntityManager,
  _dati: DatiVolume,
): Promise<number> {
  throw new Error("Da completare");
}

export async function aggiornaPrezzo(
  _manager: EntityManager,
  _id: number,
  _prezzo: string,
): Promise<number> {
  throw new Error("Da completare");
}

export async function archivia(
  _manager: EntityManager,
  _id: number,
): Promise<void> {
  throw new Error("Da completare");
}

export async function titoliAttivi(_manager: EntityManager): Promise<string[]> {
  throw new Error("Da completare");
}

export async function titoliTutti(_manager: EntityManager): Promise<string[]> {
  throw new Error("Da completare");
}

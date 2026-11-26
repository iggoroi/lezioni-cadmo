import {
  Check,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  EntityManager,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from "typeorm";

export class Collocazione {
  @Column({ type: "text" })
  sala!: string;

  @Column({ type: "text" })
  palchetto!: string;
}

@Entity({ name: "volume" })
@Check("ck_volume_anno", "`anno` >= 1450 AND `anno` <= 2100")
@Index("ix_volume_titolo", ["titolo"])
export class Volume {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 200 })
  titolo!: string;

  @Column({ type: "int" })
  anno!: number;

  @Column({ type: "decimal", precision: 8, scale: 2 })
  prezzo!: string;

  @Column({ type: "json", default: () => "(JSON_OBJECT())" })
  scheda!: { pagine?: number; lingua?: string };

  @Column(() => Collocazione, { prefix: "collocazione" })
  collocazione!: Collocazione;

  @CreateDateColumn({ type: "datetime", name: "creato_il" })
  creatoIl!: Date;

  @UpdateDateColumn({ type: "datetime", name: "aggiornato_il" })
  aggiornatoIl!: Date;

  @DeleteDateColumn({ type: "datetime", name: "archiviato_il" })
  archiviatoIl!: Date | null;

  @VersionColumn()
  version!: number;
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
  manager: EntityManager,
  dati: DatiVolume,
): Promise<number> {
  const volume = manager.create(Volume, {
    titolo: dati.titolo.trim(),
    anno: dati.anno,
    prezzo: dati.prezzo,
    scheda: dati.scheda,
    collocazione: { sala: dati.sala, palchetto: dati.palchetto },
  });
  const salvato = await manager.save(volume);
  return salvato.id;
}

export async function aggiornaPrezzo(
  manager: EntityManager,
  id: number,
  prezzo: string,
): Promise<number> {
  const volume = await manager.findOneByOrFail(Volume, { id });
  volume.prezzo = prezzo;
  const salvato = await manager.save(volume);
  return salvato.version;
}

export async function archivia(manager: EntityManager, id: number): Promise<void> {
  const volume = await manager.findOneByOrFail(Volume, { id });
  await manager.softRemove(volume);
}

export async function titoliAttivi(manager: EntityManager): Promise<string[]> {
  const righe = await manager.find(Volume, { order: { titolo: "ASC" } });
  return righe.map((riga) => riga.titolo);
}

export async function titoliTutti(manager: EntityManager): Promise<string[]> {
  const righe = await manager.find(Volume, {
    withDeleted: true,
    order: { titolo: "ASC" },
  });
  return righe.map((riga) => riga.titolo);
}

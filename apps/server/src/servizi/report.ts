import { DataSource } from "typeorm";
import { AndamentoPrestiti, CopiaDisponibile } from "../entities/viste";
import { Traccia } from "../entities/traccia";

// @snippet qb-catalogo inizio
export async function disponibili(ds: DataSource): Promise<CopiaDisponibile[]> {
  return ds
    .getRepository(CopiaDisponibile)
    .createQueryBuilder("c")
    .orderBy("c.titolo", "ASC")
    .addOrderBy("c.inventario", "ASC")
    .getMany();
}
// @snippet qb-catalogo fine

export async function andamento(ds: DataSource): Promise<AndamentoPrestiti[]> {
  return ds.getRepository(AndamentoPrestiti).find({
    order: { categoria: "ASC" },
  });
}

export async function aggiornaAndamento(ds: DataSource): Promise<void> {
  // @snippet refresh inizio
  const qr = ds.createQueryRunner();
  await qr.connect();
  try {
    await qr.query(`DELETE FROM andamento_prestiti`);
    await qr.query(`
      INSERT INTO andamento_prestiti (categoria_id, categoria, prestiti)
      SELECT cat.id, cat.nome, CAST(COUNT(p.id) AS SIGNED)
      FROM categoria cat
      LEFT JOIN libro l ON l.categoria_id = cat.id AND l.archiviato_il IS NULL
      LEFT JOIN copia c ON c.libro_id = l.id
      LEFT JOIN prestito p ON p.copia_id = c.id
      GROUP BY cat.id, cat.nome
    `);
  } finally {
    await qr.release();
  }
  // @snippet refresh fine
}

export async function tracce(ds: DataSource): Promise<Traccia[]> {
  return ds.getRepository(Traccia).find({
    order: { id: "DESC" },
    take: 40,
  });
}

export async function dimostrazioneScritture(ds: DataSource): Promise<{
  dopoInsert: number;
  dopoDelete: number;
}> {
  const qr = ds.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  try {
    // @snippet scritture inizio
    await qr.manager
      .createQueryBuilder()
      .insert()
      .into(Traccia)
      .values({
        entita: "demo",
        entitaId: "0",
        azione: "insert",
        dettaglio: {},
      })
      .execute();
    const dopoInsert = await qr.manager.count(Traccia, {
      where: { entita: "demo" },
    });
    await qr.manager
      .createQueryBuilder()
      .update(Traccia)
      .set({ azione: "update" })
      .where("entita = :e", { e: "demo" })
      .callListeners(false)
      .execute();
    await qr.manager
      .createQueryBuilder()
      .delete()
      .from(Traccia)
      .where("entita = :e", { e: "demo" })
      .callListeners(false)
      .execute();
    const dopoDelete = await qr.manager.count(Traccia, {
      where: { entita: "demo" },
    });
    // @snippet scritture fine
    await qr.rollbackTransaction();
    return { dopoInsert, dopoDelete };
  } catch (errore) {
    await qr.rollbackTransaction();
    throw errore;
  } finally {
    await qr.release();
  }
}

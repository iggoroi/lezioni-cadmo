import { DataSource, EntityManager, ILike } from "typeorm";
import { Libro } from "../entities/libro";
import { ErroreBanco } from "./errori";

export function catalogoDi(manager: EntityManager) {
  // @snippet extend inizio
  return manager.getRepository(Libro).extend({
    inCatalogo() {
      return this.createQueryBuilder("libro")
        .orderBy("libro.titolo", "ASC")
        .getMany();
    },
    perIsbn(isbn: string) {
      return this.findOne({ where: { isbn } });
    },
  });
  // @snippet extend fine
}

function testoLike(testo: string): string {
  const pulito = testo.replace(/[\\%_]/g, (c) => `\\${c}`);
  return `%${pulito}%`;
}

// @snippet find inizio
export async function cercaLibri(ds: DataSource, testo: string) {
  const filtro = testo.trim();
  return ds.getRepository(Libro).find({
    where: filtro ? { titolo: ILike(testoLike(filtro)) } : {},
    relations: { categoria: true },
    order: { titolo: "ASC" },
    take: 40,
    ...(filtro ? { cache: 3000 } : {}),
  });
}
// @snippet find fine

export async function schedaLibro(ds: DataSource, id: number) {
  const libro = await ds.getRepository(Libro).findOne({
    where: { id },
    relations: {
      categoria: true,
      contributi: { autore: true },
      copie: true,
    },
  });
  if (!libro) throw new ErroreBanco("Libro non in catalogo");
  const conDiario = await ds
    .getRepository(Libro)
    .createQueryBuilder("libro")
    .addSelect("libro.diario")
    .where("libro.id = :id", { id })
    .getOne();
  libro.diario = conDiario?.diario ?? "";
  const argomenti = await argomentiDelLibro(ds, id);
  return { ...libro, argomenti, diario: libro.diario };
}

export async function argomentiDelLibro(ds: DataSource, libroId: number) {
  // @snippet relation-qb inizio
  return ds
    .createQueryBuilder()
    .relation(Libro, "argomenti")
    .of(libroId)
    .loadMany();
  // @snippet relation-qb fine
}

export async function aggiornaTitoloSilenzioso(
  ds: DataSource,
  id: number,
  titolo: string,
): Promise<void> {
  const prima = await ds.getRepository(Libro).findOneBy({ id });
  if (!prima) throw new ErroreBanco("Libro non in catalogo");
  // @snippet silenzioso inizio
  await ds
    .createQueryBuilder()
    .update(Libro)
    .set({ titolo })
    .where("id = :id", { id })
    .callListeners(false)
    .execute();
  // @snippet silenzioso fine
  await ds
    .createQueryBuilder()
    .update(Libro)
    .set({ titolo: prima.titolo })
    .where("id = :id", { id })
    .callListeners(false)
    .execute();
}

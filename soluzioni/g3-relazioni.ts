import { EntityManager } from "typeorm";
import {
  Autore,
  Categoria,
  Editore,
  Libro,
  LibroAutore,
  Ruolo,
} from "../laboratorio/supporto/relazioni";

export async function salvaLibro(
  manager: EntityManager,
  dati: {
    titolo: string;
    isbn: string;
    anno: number;
    prezzo: string;
    editoreId: number;
    categoriaId: number;
  },
): Promise<number> {
  const editore = await manager.findOneByOrFail(Editore, { id: dati.editoreId });
  const categoria = await manager.findOneByOrFail(Categoria, {
    id: dati.categoriaId,
  });
  const libro = manager.create(Libro, {
    titolo: dati.titolo,
    isbn: dati.isbn,
    anno: dati.anno,
    prezzo: dati.prezzo,
    editore,
    categoria,
  });
  const salvato = await manager.save(libro);
  return salvato.id;
}

export async function aggiungiContributo(
  manager: EntityManager,
  libroId: number,
  autoreId: number,
  ruolo: "scritto" | "curato" | "tradotto",
): Promise<void> {
  const libro = await manager.findOneByOrFail(Libro, { id: libroId });
  const autore = await manager.findOneByOrFail(Autore, { id: autoreId });
  await manager.save(
    manager.create(LibroAutore, { libro, autore, ruolo: ruolo as Ruolo }),
  );
}

export async function nomiAutori(
  manager: EntityManager,
  libroId: number,
): Promise<string[]> {
  const righe = await manager.find(LibroAutore, {
    where: { libro: { id: libroId } },
    relations: { autore: true },
  });
  return righe.map((riga) => riga.autore.nome).sort((a, b) => a.localeCompare(b, "it"));
}

export async function nomiDiscendenti(
  manager: EntityManager,
  categoriaId: number,
): Promise<string[]> {
  const nodo = await manager.findOneByOrFail(Categoria, { id: categoriaId });
  const tutti = await manager.getTreeRepository(Categoria).findDescendants(nodo);
  return tutti
    .filter((voce) => voce.id !== nodo.id)
    .map((voce) => voce.nome)
    .sort((a, b) => a.localeCompare(b, "it"));
}

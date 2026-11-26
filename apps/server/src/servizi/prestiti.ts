import { DataSource, EntityManager, IsNull } from "typeorm";
import { Cliente } from "../entities/cliente";
import { Categoria } from "../entities/categoria";
import { Copia } from "../entities/copia";
import { Editore } from "../entities/editore";
import { Libro } from "../entities/libro";
import { Prestito } from "../entities/prestito";
import { diarioListener } from "../entities/diario";
import { ErroreBanco } from "./errori";

async function eseguiPrestito(
  manager: EntityManager,
  copiaId: number,
  clienteId: number,
): Promise<Prestito> {
  // @snippet nucleo inizio
  const copia = await manager.findOne(Copia, {
    where: { id: copiaId },
    lock: { mode: "pessimistic_write" },
  });
  if (!copia) throw new ErroreBanco("Copia inesistente");
  const cliente = await manager.findOneBy(Cliente, { id: clienteId });
  if (!cliente) throw new ErroreBanco("Cliente inesistente");
  const aperto = await manager.findOne(Prestito, {
    where: { copia: { id: copiaId }, rientratoIl: IsNull() },
  });
  if (aperto) throw new ErroreBanco("Questa copia è già in prestito");
  const prestito = manager.create(Prestito, {
    copia,
    cliente,
    iniziatoIl: new Date(),
    note: "",
  });
  return manager.save(prestito);
  // @snippet nucleo fine
}

export async function presta(
  ds: DataSource,
  copiaId: number,
  clienteId: number,
): Promise<Prestito> {
  // @snippet query-runner inizio
  const qr = ds.createQueryRunner();
  await qr.connect();
  await qr.startTransaction("READ COMMITTED");
  try {
    const salvato = await eseguiPrestito(qr.manager, copiaId, clienteId);
    await qr.commitTransaction();
    return await qr.manager.findOneOrFail(Prestito, {
      where: { id: salvato.id },
      relations: { copia: true, cliente: true },
    });
  } catch (errore) {
    await qr.rollbackTransaction();
    throw errore;
  } finally {
    await qr.release();
  }
  // @snippet query-runner fine
}

export async function prestaConTransazione(
  ds: DataSource,
  copiaId: number,
  clienteId: number,
): Promise<Prestito> {
  return ds.transaction(async (manager) => {
    const salvato = await eseguiPrestito(manager, copiaId, clienteId);
    return manager.findOneOrFail(Prestito, {
      where: { id: salvato.id },
      relations: { copia: true, cliente: true },
    });
  });
}

export async function rientra(ds: DataSource, prestitoId: number): Promise<void> {
  await ds.transaction(async (manager) => {
    const prestito = await manager.findOne(Prestito, {
      where: { id: prestitoId },
      lock: { mode: "pessimistic_write" },
    });
    if (!prestito) throw new ErroreBanco("Prestito inesistente");
    if (prestito.rientratoIl) throw new ErroreBanco("Prestito già rientrato");
    prestito.rientratoIl = new Date();
    await manager.save(prestito);
  });
}

export async function prestitiAperti(ds: DataSource): Promise<Prestito[]> {
  return ds.getRepository(Prestito).find({
    where: { rientratoIl: IsNull() },
    relations: { copia: { libro: true }, cliente: true },
    order: { iniziatoIl: "ASC" },
  });
}

export async function cicloListener(ds: DataSource): Promise<{
  diario: string;
  eventi: string[];
}> {
  const prima = diarioListener.length;
  const editore = await ds.getRepository(Editore).find({ take: 1 });
  const categoria = await ds.getRepository(Categoria).find({ take: 1 });
  if (!editore[0] || !categoria[0]) {
    throw new ErroreBanco("Il catalogo è vuoto");
  }
  const isbn = `978${Date.now().toString().slice(-10)}`;
  const libro = ds.getRepository(Libro).create({
    titolo: "Bozza di lezione",
    isbn,
    anno: 1999,
    prezzo: "1.00",
    scheda: { lingua: "it" },
    diario: "",
    editore: editore[0],
    categoria: categoria[0],
  });
  await ds.getRepository(Libro).save(libro);
  libro.titolo = "Bozza corretta";
  await ds.getRepository(Libro).save(libro);
  await ds.getRepository(Libro).softRemove(libro);
  await ds.getRepository(Libro).recover(libro);
  const ricaricato = await ds
    .getRepository(Libro)
    .createQueryBuilder("libro")
    .addSelect("libro.diario")
    .where("libro.id = :id", { id: libro.id })
    .getOneOrFail();
  await ds.getRepository(Libro).remove(ricaricato);
  return {
    diario: ricaricato.diario,
    eventi: diarioListener.slice(prima),
  };
}

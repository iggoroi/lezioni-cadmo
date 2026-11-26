import { DataSource, IsNull } from "typeorm";
import {
  Cliente,
  Copia,
  Prestito,
  Traccia,
} from "../laboratorio/supporto/prestito";

async function scrivi(
  manager: DataSource["manager"],
  copiaId: number,
  clienteId: number,
): Promise<number> {
  const copia = await manager.findOne(Copia, {
    where: { id: copiaId },
    lock: { mode: "pessimistic_write" },
  });
  if (!copia) throw new Error("Copia inesistente");
  const cliente = await manager.findOneByOrFail(Cliente, { id: clienteId });
  const aperto = await manager.findOne(Prestito, {
    where: { copia: { id: copiaId }, rientratoIl: IsNull() },
  });
  if (aperto) throw new Error("Questa copia è già in prestito");
  const prestito = await manager.save(
    manager.create(Prestito, { copia, cliente, rientratoIl: null }),
  );
  await manager.insert(Traccia, { azione: "prestito", copiaId });
  return prestito.id;
}

export async function presta(
  ds: DataSource,
  copiaId: number,
  clienteId: number,
): Promise<number> {
  return ds.transaction((manager) => scrivi(manager, copiaId, clienteId));
}

export async function prestaPoiFallisce(
  ds: DataSource,
  copiaId: number,
  clienteId: number,
): Promise<void> {
  await ds.transaction(async (manager) => {
    await scrivi(manager, copiaId, clienteId);
    throw new Error("guasto dopo la scrittura");
  });
}

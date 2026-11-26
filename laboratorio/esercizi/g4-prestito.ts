import { DataSource } from "typeorm";

export async function presta(
  _ds: DataSource,
  _copiaId: number,
  _clienteId: number,
): Promise<number> {
  throw new Error("Da completare");
}

export async function prestaPoiFallisce(
  _ds: DataSource,
  _copiaId: number,
  _clienteId: number,
): Promise<void> {
  throw new Error("Da completare");
}

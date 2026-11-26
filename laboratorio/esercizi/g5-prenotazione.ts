import { DataSource, MigrationInterface, QueryRunner } from "typeorm";

export class MigrazionePrenotazione implements MigrationInterface {
  async up(_q: QueryRunner): Promise<void> {
    throw new Error("Da completare");
  }

  async down(_q: QueryRunner): Promise<void> {
    throw new Error("Da completare");
  }
}

export async function prenota(
  _ds: DataSource,
  _copiaId: number,
  _clienteId: number,
): Promise<number> {
  throw new Error("Da completare");
}

export async function copiaDisponibile(
  _ds: DataSource,
  _copiaId: number,
): Promise<boolean> {
  throw new Error("Da completare");
}

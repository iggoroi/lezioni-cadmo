import mysql from "mysql2/promise";

const AMMESSI = new Set(["cadmo_check", "cadmo_soluzioni", "cadmo_validate"]);

export function urlDatabase(base: string, nome: string): string {
  if (!AMMESSI.has(nome)) throw new Error("Database non ammesso");
  const url = new URL(base);
  url.pathname = `/${nome}`;
  return url.toString();
}

async function admin(base: string): Promise<mysql.Connection> {
  const url = new URL(base);
  url.pathname = "/mysql";
  return mysql.createConnection(url.toString());
}

export async function ricreaDatabase(base: string, nome: string): Promise<void> {
  if (!AMMESSI.has(nome)) throw new Error("Database non ammesso");
  const client = await admin(base);
  try {
    await client.query(`DROP DATABASE IF EXISTS \`${nome}\``);
    await client.query(
      `CREATE DATABASE \`${nome}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await client.end();
  }
}

export async function eliminaDatabase(base: string, nome: string): Promise<void> {
  if (!AMMESSI.has(nome)) throw new Error("Database non ammesso");
  const client = await admin(base);
  try {
    await client.query(`DROP DATABASE IF EXISTS \`${nome}\``);
  } finally {
    await client.end();
  }
}

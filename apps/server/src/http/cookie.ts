import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { Request, Response } from "express";

export function nuovoToken(): string {
  return randomBytes(24).toString("hex");
}

export function leggiCookie(req: Request, nome: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const parte of header.split(";")) {
    const [chiave, ...resto] = parte.trim().split("=");
    if (chiave === nome) return decodeURIComponent(resto.join("="));
  }
  return undefined;
}

export function scriviCookie(res: Response, nome: string, valore: string): void {
  res.append(
    "Set-Cookie",
    `${nome}=${encodeURIComponent(valore)}; HttpOnly; SameSite=Lax; Path=/`,
  );
}

export function cancellaCookie(res: Response, nome: string): void {
  res.append("Set-Cookie", `${nome}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

export function tokenDocente(password: string): string {
  return createHmac("sha256", password).update("cadmo-docente").digest("hex");
}

export function docenteValido(cookie: string | undefined, password: string): boolean {
  if (!cookie || !password) return false;
  const atteso = tokenDocente(password);
  const a = Buffer.from(cookie);
  const b = Buffer.from(atteso);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

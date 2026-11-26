export class ErroreApi extends Error {
  constructor(messaggio: string) {
    super(messaggio);
    this.name = "ErroreApi";
  }
}

export async function api<T>(percorso: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  const risposta = await fetch(percorso, { ...init, headers });
  const testo = await risposta.text();
  const corpo = testo ? (JSON.parse(testo) as { errore?: string }) : {};
  if (!risposta.ok) throw new ErroreApi(corpo.errore || risposta.statusText);
  return corpo as T;
}

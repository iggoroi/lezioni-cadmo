export const MARCATORE_ESITO = "CADMO_ESITO ";

export function estraiEsito(
  stdout: string,
): { ok: boolean; messaggi: string[] } | null {
  const righe = stdout.split(/\r?\n/);
  for (let i = righe.length - 1; i >= 0; i--) {
    const riga = righe[i];
    if (!riga.startsWith(MARCATORE_ESITO)) continue;
    try {
      const json = JSON.parse(riga.slice(MARCATORE_ESITO.length)) as {
        ok?: unknown;
        messaggi?: unknown;
      };
      if (typeof json.ok !== "boolean" || !Array.isArray(json.messaggi)) return null;
      return { ok: json.ok, messaggi: json.messaggi.map((m) => String(m)) };
    } catch {
      return null;
    }
  }
  return null;
}

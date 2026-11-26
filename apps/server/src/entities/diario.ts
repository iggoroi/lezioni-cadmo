/** Eventi After* : non vengono riscritti sulla riga, restano in memoria. */
export const diarioListener: string[] = [];

export function segna(evento: string): void {
  diarioListener.push(`${new Date().toISOString()} ${evento}`);
  if (diarioListener.length > 80) diarioListener.shift();
}

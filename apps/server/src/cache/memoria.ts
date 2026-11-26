import { QueryResultCache } from "typeorm/cache/QueryResultCache";
import { QueryResultCacheOptions } from "typeorm/cache/QueryResultCacheOptions";

// @snippet memoria inizio
/** Cache in memoria del processo: niente Redis, si vede il meccanismo. */
export class MemoriaCache implements QueryResultCache {
  private dati = new Map<string, QueryResultCacheOptions>();

  async connect(): Promise<void> {}

  async disconnect(): Promise<void> {
    this.dati.clear();
  }

  async synchronize(): Promise<void> {}

  async getFromCache(
    opzioni: QueryResultCacheOptions,
  ): Promise<QueryResultCacheOptions | undefined> {
    const chiave = opzioni.identifier || opzioni.query || "";
    const salvata = this.dati.get(chiave);
    if (!salvata || this.isExpired(salvata)) return undefined;
    return salvata;
  }

  async storeInCache(opzioni: QueryResultCacheOptions): Promise<void> {
    const chiave = opzioni.identifier || opzioni.query || "";
    this.dati.set(chiave, { ...opzioni, time: Date.now() });
  }

  isExpired(salvata: QueryResultCacheOptions): boolean {
    if (!salvata.time) return true;
    return Date.now() - salvata.time > salvata.duration;
  }

  async clear(): Promise<void> {
    this.dati.clear();
  }

  async remove(identificatori: string[]): Promise<void> {
    for (const id of identificatori) this.dati.delete(id);
  }
}
// @snippet memoria fine

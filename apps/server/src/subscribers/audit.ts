import {
  EventSubscriber,
  EntitySubscriberInterface,
  InsertEvent,
  RecoverEvent,
  RemoveEvent,
  SoftRemoveEvent,
  UpdateEvent,
} from "typeorm";
import { Traccia } from "../entities/traccia";

const OSSERVATE = new Set([
  "libro",
  "prestito",
  "prenotazione",
  "cliente",
  "movimento",
]);

function idDi(evento: {
  entityId?: unknown;
  entity?: unknown;
  databaseEntity?: unknown;
}): string {
  const entita = evento.entity as { id?: unknown } | undefined;
  const salvata = evento.databaseEntity as { id?: unknown } | undefined;
  const id = evento.entityId ?? entita?.id ?? salvata?.id;
  return id == null ? "" : String(id);
}

// @snippet subscriber inizio
@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface {
  async dopo(
    evento: {
      metadata: { tableName: string };
      manager: InsertEvent<unknown>["manager"];
      entityId?: unknown;
      entity?: unknown;
      databaseEntity?: unknown;
    },
    azione: string,
  ): Promise<void> {
    const tabella = evento.metadata.tableName;
    if (!OSSERVATE.has(tabella)) return;
    await evento.manager.insert(Traccia, {
      entita: tabella,
      entitaId: idDi(evento),
      azione,
      dettaglio: {},
    });
  }

  afterInsert(evento: InsertEvent<unknown>): Promise<void> {
    return this.dopo(evento, "insert");
  }

  afterUpdate(evento: UpdateEvent<unknown>): Promise<void> {
    return this.dopo(evento, "update");
  }

  afterRemove(evento: RemoveEvent<unknown>): Promise<void> {
    return this.dopo(evento, "remove");
  }

  afterSoftRemove(evento: SoftRemoveEvent<unknown>): Promise<void> {
    return this.dopo(evento, "soft-remove");
  }

  afterRecover(evento: RecoverEvent<unknown>): Promise<void> {
    return this.dopo(evento, "recover");
  }
}
// @snippet subscriber fine

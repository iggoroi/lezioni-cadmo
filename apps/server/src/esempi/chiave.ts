import { Column, Entity, PrimaryColumn } from "typeorm";

// @snippet primary-column inizio
@Entity({ name: "esempio_codice", synchronize: false })
export class CodiceSala {
  @PrimaryColumn({ type: "text" })
  codice!: string;

  @Column({ type: "text" })
  descrizione!: string;
}
// @snippet primary-column fine

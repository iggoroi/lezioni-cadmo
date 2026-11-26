import { ValueTransformer } from "typeorm";

// @snippet transformer inizio
/** In tabella la sigla è sempre maiuscola, qualunque cosa arrivi dal form. */
export const maiuscolo: ValueTransformer = {
  to: (valore: string | null) => valore?.trim().toUpperCase() ?? null,
  from: (valore: string | null) => valore,
};
// @snippet transformer fine

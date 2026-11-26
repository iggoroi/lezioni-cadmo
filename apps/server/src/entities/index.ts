export { Indirizzo } from "./indirizzo";
export { Editore } from "./editore";
export { Autore } from "./autore";
export { ProfiloAutore } from "./profilo-autore";
export { Categoria } from "./categoria";
export { Argomento } from "./argomento";
export { Libro } from "./libro";
export { LibroAutore, RuoloAutore } from "./libro-autore";
export { Copia } from "./copia";
export { Cliente } from "./cliente";
export { Tessera } from "./tessera";
export { Prestito } from "./prestito";
export { Prenotazione } from "./prenotazione";
export { Movimento, Vendita, Acquisto } from "./movimento";
export { Traccia } from "./traccia";
export { CopiaDisponibile, AndamentoPrestiti } from "./viste";
export {
  CorsoStudente,
  CorsoProgresso,
  CorsoConsegna,
  CorsoRipasso,
  CorsoAula,
} from "./corso";

import { Acquisto, Movimento, Vendita } from "./movimento";
import { AndamentoPrestiti, CopiaDisponibile } from "./viste";
import { Argomento } from "./argomento";
import { Autore } from "./autore";
import { Categoria } from "./categoria";
import { Cliente } from "./cliente";
import { Copia } from "./copia";
import {
  CorsoAula,
  CorsoConsegna,
  CorsoProgresso,
  CorsoRipasso,
  CorsoStudente,
} from "./corso";
import { Editore } from "./editore";
import { Libro } from "./libro";
import { LibroAutore } from "./libro-autore";
import { Prenotazione } from "./prenotazione";
import { Prestito } from "./prestito";
import { ProfiloAutore } from "./profilo-autore";
import { Tessera } from "./tessera";
import { Traccia } from "./traccia";

export const entita = [
  Editore,
  Autore,
  ProfiloAutore,
  Categoria,
  Argomento,
  Libro,
  LibroAutore,
  Copia,
  Cliente,
  Tessera,
  Prestito,
  Prenotazione,
  Movimento,
  Vendita,
  Acquisto,
  Traccia,
  CopiaDisponibile,
  AndamentoPrestiti,
  CorsoStudente,
  CorsoProgresso,
  CorsoConsegna,
  CorsoRipasso,
  CorsoAula,
];

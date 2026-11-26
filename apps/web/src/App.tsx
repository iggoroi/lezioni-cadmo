import { Navigate, Route, Routes } from "react-router-dom";
import { Banco, SchedaLibro } from "./Banco";
import { Cornice } from "./Cornice";
import { Docente } from "./Docente";
import { Ingresso } from "./Ingresso";
import { Lezione } from "./Lezione";
import { Mappa } from "./Mappa";
import { Oggi } from "./Oggi";
import { Schema } from "./Schema";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Ingresso />} />
      <Route element={<Cornice />}>
        <Route path="/oggi" element={<Oggi />} />
        <Route path="/lezione/:id" element={<Lezione />} />
        <Route path="/mappa" element={<Mappa />} />
        <Route path="/schema" element={<Schema />} />
        <Route path="/banco" element={<Banco />} />
        <Route path="/banco/:id" element={<SchedaLibro />} />
        <Route path="/docente" element={<Docente />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

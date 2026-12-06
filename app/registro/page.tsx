import { Suspense } from "react";
import Formulario from "@/components/Formulario";

// Ventana de entrada de datos: /registro (nuevo) o /registro?id=... (editar)
export default function Registro() {
  return (
    <Suspense fallback={<p className="p-4 text-gray-500">Cargando...</p>}>
      <Formulario />
    </Suspense>
  );
}

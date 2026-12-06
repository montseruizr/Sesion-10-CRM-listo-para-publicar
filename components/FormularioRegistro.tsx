"use client";

import { useState } from "react";
import type { Campo, Estado, TipoCampo } from "@/lib/crm";

type Props = {
  titulo: string;
  campos: Campo[];
  estados: Estado[];
  inicial?: Record<string, any> | null;
  onGuardar: (datos: Record<string, any>) => Promise<void>;
  onCancelar: () => void;
};

const tipoInput: Record<TipoCampo, string> = {
  texto: "text",
  telefono: "tel",
  correo: "email",
  numero: "number",
  dinero: "number",
  fecha: "date",
  fechahora: "datetime-local",
  notas: "textarea",
  opcion: "select",
};

const estiloInput =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none";

export default function FormularioRegistro({
  titulo,
  campos,
  estados,
  inicial,
  onGuardar,
  onCancelar,
}: Props) {
  const [valores, setValores] = useState<Record<string, any>>(() => {
    const v: Record<string, any> = {};
    for (const c of campos) v[c.nombre] = inicial?.[c.nombre] ?? "";
    return v;
  });
  const [estado, setEstado] = useState<string>(
    inicial?.estado ?? estados[0]?.nombre ?? ""
  );
  const [guardando, setGuardando] = useState(false);

  function cambiar(nombre: string, valor: string) {
    setValores((prev) => ({ ...prev, [nombre]: valor }));
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);

    const datos: Record<string, any> = { estado };
    for (const c of campos) {
      const v = valores[c.nombre];
      if (v === "" || v === undefined || v === null) {
        datos[c.nombre] = null;
      } else if (c.tipo === "numero" || c.tipo === "dinero") {
        datos[c.nombre] = Number(v);
      } else {
        datos[c.nombre] = v;
      }
    }

    await onGuardar(datos);
    setGuardando(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={enviar}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 className="mb-4 text-lg font-semibold text-gray-900">{titulo}</h2>

        <div className="space-y-4">
          {campos.map((c) => {
            const tipo = tipoInput[c.tipo];
            return (
              <div key={c.nombre}>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  {c.etiqueta}
                  {c.obligatorio && <span className="text-red-500"> *</span>}
                </label>

                {tipo === "textarea" ? (
                  <textarea
                    rows={3}
                    className={estiloInput}
                    value={valores[c.nombre]}
                    onChange={(e) => cambiar(c.nombre, e.target.value)}
                    required={c.obligatorio}
                  />
                ) : tipo === "select" ? (
                  <select
                    className={estiloInput}
                    value={valores[c.nombre]}
                    onChange={(e) => cambiar(c.nombre, e.target.value)}
                    required={c.obligatorio}
                  >
                    <option value="">Elige una opción</option>
                    {c.opciones?.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={tipo}
                    step={c.tipo === "dinero" ? "0.01" : undefined}
                    className={estiloInput}
                    value={valores[c.nombre]}
                    onChange={(e) => cambiar(c.nombre, e.target.value)}
                    required={c.obligatorio}
                  />
                )}
              </div>
            );
          })}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Estado
            </label>
            <select
              className={estiloInput}
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            >
              {estados.map((e) => (
                <option key={e.nombre} value={e.nombre}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  );
}

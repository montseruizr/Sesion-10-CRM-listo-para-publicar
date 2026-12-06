"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { crearCliente } from "@/lib/supabase/client";
import { crm, type Campo } from "@/lib/crm";

type Valores = Record<string, string>;

const tipoInput: Record<string, string> = {
  texto: "text",
  telefono: "tel",
  correo: "email",
  numero: "number",
  dinero: "number",
  fecha: "date",
  fechahora: "datetime-local",
};

// Convierte lo que viene de Supabase a lo que entiende el formulario
function aFormulario(campo: Campo, v: unknown): string {
  if (v === null || v === undefined) return "";
  if (campo.tipo === "fecha") return String(v).slice(0, 10);
  if (campo.tipo === "fechahora") {
    const d = new Date(String(v));
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }
  return String(v);
}

// Convierte lo del formulario a lo que guarda Supabase
function aSupabase(campo: Campo, v: string): unknown {
  if (v === "") return null;
  if (campo.tipo === "numero" || campo.tipo === "dinero") return Number(v);
  if (campo.tipo === "fechahora") return new Date(v).toISOString();
  return v;
}

export default function Formulario() {
  const id = useSearchParams().get("id") ?? undefined;
  const router = useRouter();
  const supabase = crearCliente();
  const [valores, setValores] = useState<Valores>({ estado: crm.estados[0].nombre });
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(!!id);

  useEffect(() => {
    if (!id) return;
    supabase
      .from(crm.tabla)
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) setError("No se encontró el registro.");
        else {
          const v: Valores = { estado: String(data.estado ?? crm.estados[0].nombre) };
          crm.campos.forEach((c) => (v[c.nombre] = aFormulario(c, data[c.nombre])));
          setValores(v);
        }
        setCargando(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setGuardando(true);
    const datos: Record<string, unknown> = { estado: valores.estado };
    crm.campos.forEach((c) => (datos[c.nombre] = aSupabase(c, valores[c.nombre] ?? "")));
    const { error } = id
      ? await supabase.from(crm.tabla).update(datos).eq("id", id)
      : await supabase.from(crm.tabla).insert(datos);
    setGuardando(false);
    if (error) {
      setError(
        error.code === "42501"
          ? "Supabase no da permiso. Corre otra vez el SQL completo de /sql."
          : "No se pudo guardar: " + error.message
      );
      return;
    }
    router.push("/");
    router.refresh();
  }

  const poner = (nombre: string, v: string) => setValores((x) => ({ ...x, [nombre]: v }));
  const clase = "w-full border rounded-lg px-3 py-3 bg-white text-gray-900";

  if (cargando) return <p className="p-4 text-gray-500">Cargando...</p>;

  return (
    <main className="max-w-xl mx-auto p-4">
      <form onSubmit={guardar} className="bg-white rounded-2xl shadow p-6 space-y-4">
        <h1 className="text-xl font-bold text-gray-900">
          {id ? `Editar ${crm.registro}` : `Nuevo ${crm.registro}`}
        </h1>

        {crm.campos.map((c) => (
          <label key={c.nombre} className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">
              {c.etiqueta}
              {c.obligatorio && <span className="text-red-600"> *</span>}
            </span>
            {c.tipo === "notas" ? (
              <textarea
                rows={3}
                required={c.obligatorio}
                value={valores[c.nombre] ?? ""}
                onChange={(e) => poner(c.nombre, e.target.value)}
                className={clase}
              />
            ) : c.tipo === "opcion" ? (
              <select
                required={c.obligatorio}
                value={valores[c.nombre] ?? ""}
                onChange={(e) => poner(c.nombre, e.target.value)}
                className={clase}
              >
                <option value="">Elige una opción</option>
                {(c.opciones ?? []).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                type={tipoInput[c.tipo]}
                step={c.tipo === "dinero" ? "0.01" : undefined}
                required={c.obligatorio}
                value={valores[c.nombre] ?? ""}
                onChange={(e) => poner(c.nombre, e.target.value)}
                className={clase}
              />
            )}
          </label>
        ))}

        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">Estado</span>
          <select value={valores.estado} onChange={(e) => poner("estado", e.target.value)} className={clase}>
            {crm.estados.map((e) => (
              <option key={e.nombre}>{e.nombre}</option>
            ))}
          </select>
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-2">
          <button
            disabled={guardando}
            className="flex-1 bg-gray-900 text-white rounded-lg py-3 font-semibold disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar"}
          </button>
          <Link href="/" className="border rounded-lg px-4 py-3 text-gray-700">
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  );
}

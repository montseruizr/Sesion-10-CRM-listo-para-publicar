"use client";

import { useEffect, useMemo, useState } from "react";
import { crearCliente } from "@/lib/supabase/client";
import { crmGastos as crm } from "@/lib/crm";
import type { Campo } from "@/lib/crm";
import EtiquetaEstado from "@/components/EtiquetaEstado";
import FormularioRegistro from "@/components/FormularioRegistro";

type Registro = Record<string, any> & { id: string; estado: string };

function mostrar(campo: Campo, valor: any): string {
  if (valor === null || valor === undefined || valor === "") return "—";
  switch (campo.tipo) {
    case "dinero":
      return Number(valor).toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0,
      });
    case "numero":
      return Number(valor).toLocaleString("es-MX");
    case "fecha":
      return new Date(valor + "T00:00:00").toLocaleDateString("es-MX");
    case "fechahora":
      return new Date(valor).toLocaleString("es-MX");
    default:
      return String(valor);
  }
}

export default function PaginaGastos() {
  const supabase = crearCliente();
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");

  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [editando, setEditando] = useState<Registro | null>(null);

  const columnas = crm.campos.filter((c) => c.enLista);
  const campoCategoria = crm.campos.find((c) => c.nombre === "categoria");

  async function cargar() {
    setCargando(true);
    const { data, error } = await supabase
      .from(crm.tabla)
      .select("*")
      .order("fecha", { ascending: false, nullsFirst: false });

    if (error) setError(error.message);
    else {
      setError(null);
      setRegistros((data ?? []) as Registro[]);
    }
    setCargando(false);
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return registros.filter((r) => {
      if (filtroEstado && r.estado !== filtroEstado) return false;
      if (filtroCategoria && r.categoria !== filtroCategoria) return false;
      if (!q) return true;
      return ["concepto", "propiedad"].some((n) =>
        String(r[n] ?? "").toLowerCase().includes(q)
      );
    });
  }, [registros, busqueda, filtroEstado, filtroCategoria]);

  const totalGastos = useMemo(
    () => filtrados.reduce((suma, r) => suma + Number(r.monto ?? 0), 0),
    [filtrados]
  );

  async function guardar(datos: Record<string, any>) {
    const { error } = editando
      ? await supabase.from(crm.tabla).update(datos).eq("id", editando.id)
      : await supabase.from(crm.tabla).insert(datos);

    if (error) {
      alert("No se pudo guardar: " + error.message);
      return;
    }
    cerrarFormulario();
    await cargar();
  }

  async function borrar(r: Registro) {
    if (!confirm(`¿Borrar el gasto "${r.concepto}"?`)) return;
    const { error } = await supabase.from(crm.tabla).delete().eq("id", r.id);
    if (error) {
      alert("No se pudo borrar: " + error.message);
      return;
    }
    await cargar();
  }

  function abrirNuevo() {
    setEditando(null);
    setFormularioAbierto(true);
  }

  function abrirEditar(r: Registro) {
    setEditando(r);
    setFormularioAbierto(true);
  }

  function cerrarFormulario() {
    setFormularioAbierto(false);
    setEditando(null);
  }

  const colorDe = (nombre: string) =>
    crm.estados.find((e) => e.nombre === nombre)?.color;

  const estiloFiltro =
    "rounded-md border border-gray-300 bg-white px-3 py-2 text-sm";

  return (
    <main className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{crm.titulo}</h1>
          <p className="text-sm text-gray-500">
            Registra los gastos de publicidad, lonas, anuncios y más.
          </p>
        </div>
        <button
          onClick={abrirNuevo}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Nuevo {crm.registro}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Buscar por concepto o propiedad..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className={`${estiloFiltro} min-w-[240px] flex-1`}
        />
        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className={estiloFiltro}
        >
          <option value="">Todas las categorías</option>
          {campoCategoria?.opciones?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className={estiloFiltro}
        >
          <option value="">Todos los estatus</option>
          {crm.estados.map((e) => (
            <option key={e.nombre} value={e.nombre}>
              {e.nombre}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          Error al cargar: {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-700">
            <tr>
              {columnas.map((c) => (
                <th key={c.nombre} className="px-4 py-3 font-semibold">
                  {c.etiqueta}
                </th>
              ))}
              <th className="px-4 py-3 font-semibold">Estado</th>
              <th className="px-4 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td
                  colSpan={columnas.length + 2}
                  className="px-4 py-6 text-center text-gray-500"
                >
                  Cargando...
                </td>
              </tr>
            ) : filtrados.length === 0 ? (
              <tr>
                <td
                  colSpan={columnas.length + 2}
                  className="px-4 py-6 text-center text-gray-500"
                >
                  No hay gastos para mostrar.
                </td>
              </tr>
            ) : (
              filtrados.map((r) => (
                <tr key={r.id} className="border-t border-gray-100">
                  {columnas.map((c) => (
                    <td key={c.nombre} className="px-4 py-3 text-gray-800">
                      {mostrar(c, r[c.nombre])}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <EtiquetaEstado nombre={r.estado} color={colorDe(r.estado)} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => abrirEditar(r)}
                      className="mr-3 text-blue-600 hover:underline"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => borrar(r)}
                      className="text-red-600 hover:underline"
                    >
                      Borrar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm">
        <span className="mr-2 font-semibold text-gray-700">Total de gastos:</span>
        <span className="font-bold text-gray-900">
          {totalGastos.toLocaleString("es-MX", {
            style: "currency",
            currency: "MXN",
            maximumFractionDigits: 0,
          })}
        </span>
      </div>

      {formularioAbierto && (
        <FormularioRegistro
          titulo={editando ? `Editar ${crm.registro}` : `Nuevo ${crm.registro}`}
          campos={crm.campos}
          estados={crm.estados}
          inicial={editando}
          onGuardar={guardar}
          onCancelar={cerrarFormulario}
        />
      )}
    </main>
  );
}

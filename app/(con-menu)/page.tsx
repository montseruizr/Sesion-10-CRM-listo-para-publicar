"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { crearCliente } from "@/lib/supabase/client";
import { crmProspectos } from "@/lib/crm";

type Fila = Record<string, any>;

const colorHex: Record<string, string> = {
  gris: "#9ca3af",
  azul: "#3b82f6",
  amarillo: "#eab308",
  naranja: "#f97316",
  verde: "#22c55e",
  morado: "#a855f7",
  rojo: "#ef4444",
};

export default function PanelInicio() {
  const supabase = crearCliente();
  const [prospectos, setProspectos] = useState<Fila[]>([]);
  const [propiedades, setPropiedades] = useState<Fila[]>([]);
  const [asesores, setAsesores] = useState<Fila[]>([]);
  const [seguimientos, setSeguimientos] = useState<Fila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function cargar() {
      const [p, pr, a, s] = await Promise.all([
        supabase.from("prospectos").select("*"),
        supabase.from("propiedades").select("*"),
        supabase.from("asesores").select("*"),
        supabase
          .from("seguimientos")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(3),
      ]);

      const primerError = p.error || pr.error || a.error || s.error;
      if (primerError) setError(primerError.message);

      setProspectos(p.data ?? []);
      setPropiedades(pr.data ?? []);
      setAsesores(a.data ?? []);
      setSeguimientos(s.data ?? []);
      setCargando(false);
    }
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ventas = asesores.reduce((suma, x) => suma + Number(x.ventas ?? 0), 0);
  const rentas = asesores.reduce((suma, x) => suma + Number(x.rentas ?? 0), 0);

  const porEstado = crmProspectos.estados.map((e) => ({
    nombre: e.nombre,
    color: colorHex[e.color],
    cantidad: prospectos.filter((x) => x.estado === e.nombre).length,
  }));

  const total = prospectos.length;
  let acumulado = 0;
  const tramos = porEstado
    .filter((e) => e.cantidad > 0)
    .map((e) => {
      const inicio = (acumulado / Math.max(total, 1)) * 100;
      acumulado += e.cantidad;
      const fin = (acumulado / Math.max(total, 1)) * 100;
      return `${e.color} ${inicio}% ${fin}%`;
    });
  const fondoDona =
    tramos.length > 0 ? `conic-gradient(${tramos.join(", ")})` : "#e5e7eb";

  const tarjetas = [
    { titulo: "Prospectos", valor: prospectos.length, ruta: "/prospectos" },
    { titulo: "Propiedades", valor: propiedades.length, ruta: "/propiedades" },
    { titulo: "Ventas", valor: ventas, ruta: "/asesores" },
    { titulo: "Rentas", valor: rentas, ruta: "/asesores" },
  ];

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-2xl font-bold text-gray-900">
        ¡Bienvenido a Confía Inmuebles!
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Tu CRM inmobiliario, todo en un solo lugar.
      </p>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          Error al cargar: {error}
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {tarjetas.map((t) => (
          <Link
            key={t.titulo}
            href={t.ruta}
            className="rounded-xl border border-gray-200 bg-white p-4 text-center hover:border-blue-400"
          >
            <div className="text-sm text-gray-500">{t.titulo}</div>
            <div className="text-3xl font-bold text-gray-900">
              {cargando ? "…" : t.valor}
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-4 font-semibold text-gray-900">
            Prospectos por estatus
          </h2>
          <div className="flex items-center gap-6">
            <div
              className="relative h-36 w-36 shrink-0 rounded-full"
              style={{ background: fondoDona }}
            >
              <div className="absolute inset-4 flex items-center justify-center rounded-full bg-white text-2xl font-bold text-gray-900">
                {total}
              </div>
            </div>
            <ul className="space-y-1 text-sm">
              {porEstado.map((e) => (
                <li key={e.nombre} className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ background: e.color }}
                  />
                  <span className="text-gray-700">{e.nombre}</span>
                  <span className="ml-auto font-medium text-gray-900">
                    {e.cantidad}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Actividad reciente</h2>
            <Link href="/seguimientos" className="text-sm text-blue-600 hover:underline">
              Ver todas
            </Link>
          </div>
          {seguimientos.length === 0 ? (
            <p className="text-sm text-gray-500">Todavía no hay actividad.</p>
          ) : (
            <ul className="space-y-3">
              {seguimientos.map((s) => (
                <li key={s.id} className="text-sm">
                  <div className="font-medium text-gray-900">{s.prospecto}</div>
                  <div className="text-gray-500">
                    {s.actividad ?? "Actividad"}
                    {s.fecha
                      ? " • " +
                        new Date(s.fecha + "T00:00:00").toLocaleDateString("es-MX")
                      : ""}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}

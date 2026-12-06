"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { crearCliente } from "@/lib/supabase/client";

const enlaces = [
  { texto: "Inicio", ruta: "/" },
  { texto: "Prospectos", ruta: "/prospectos" },
  { texto: "Inventario", ruta: "/propiedades" },
  { texto: "Seguimiento", ruta: "/seguimientos" },
  { texto: "Asesores", ruta: "/asesores" },
  { texto: "Gastos", ruta: "/gastos" },
];

export default function MenuLateral() {
  const ruta = usePathname();
  const router = useRouter();

  async function cerrarSesion() {
    const supabase = crearCliente();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col bg-blue-950 p-4 text-white">
            <Link href="/" className="mb-8 block px-2">
        <img src="/logo.png" alt="Confía Inmuebles" className="w-full" />
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {enlaces.map((e) => {
          const activo = e.ruta === "/" ? ruta === "/" : ruta.startsWith(e.ruta);
          return (
            <Link
              key={e.ruta}
              href={e.ruta}
              className={`rounded-md px-3 py-2 text-sm ${
                activo
                  ? "bg-blue-600 font-medium"
                  : "text-blue-100 hover:bg-blue-900"
              }`}
            >
              {e.texto}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={cerrarSesion}
        className="rounded-md px-3 py-2 text-left text-sm text-blue-100 hover:bg-blue-900"
      >
        Cerrar sesión
      </button>
    </aside>
  );
}

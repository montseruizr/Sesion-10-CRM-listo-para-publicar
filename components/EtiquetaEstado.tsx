import type { Color } from "@/lib/crm";

const clases: Record<Color, string> = {
  gris: "bg-gray-200 text-gray-700",
  azul: "bg-blue-100 text-blue-800",
  amarillo: "bg-yellow-100 text-yellow-800",
  naranja: "bg-orange-100 text-orange-800",
  verde: "bg-green-100 text-green-800",
  morado: "bg-purple-100 text-purple-800",
  rojo: "bg-red-100 text-red-800",
};

export default function EtiquetaEstado({
  nombre,
  color,
}: {
  nombre: string;
  color?: Color;
}) {
  return (
    <span
      className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
        clases[color ?? "gris"]
      }`}
    >
      {nombre}
    </span>
  );
}

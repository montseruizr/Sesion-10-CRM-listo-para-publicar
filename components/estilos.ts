import type { Color, Campo } from "@/lib/crm";

// Colores de los estados (escritos completos para que Tailwind los incluya)
export const colorEstado: Record<Color, string> = {
  gris: "bg-gray-100 text-gray-700 border-gray-300",
  azul: "bg-blue-100 text-blue-800 border-blue-300",
  amarillo: "bg-yellow-100 text-yellow-800 border-yellow-300",
  naranja: "bg-orange-100 text-orange-800 border-orange-300",
  verde: "bg-green-100 text-green-800 border-green-300",
  morado: "bg-purple-100 text-purple-800 border-purple-300",
  rojo: "bg-red-100 text-red-800 border-red-300",
};

export const pesos = (n: number) =>
  n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });

// Cómo se ve un valor en la lista
export function mostrar(campo: Campo, valor: unknown): string {
  if (valor === null || valor === undefined || valor === "") return "—";
  if (campo.tipo === "dinero") return pesos(Number(valor));
  if (campo.tipo === "fecha") {
    const [a, m, d] = String(valor).slice(0, 10).split("-");
    return `${d}/${m}/${a}`;
  }
  if (campo.tipo === "fechahora") {
    return new Date(String(valor)).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" });
  }
  return String(valor);
}

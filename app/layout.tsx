import type { Metadata } from "next";
import "./globals.css";
import { crm } from "@/lib/crm";

export const metadata: Metadata = {
  title: crm.titulo,
  description: crm.titulo,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}

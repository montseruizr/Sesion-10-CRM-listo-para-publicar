import { crm, type Campo } from "@/lib/crm";

// Arma el SQL de tu tabla a partir de lib/crm.ts
const tipoSql: Record<string, string> = {
  texto: "text",
  telefono: "text",
  correo: "text",
  notas: "text",
  opcion: "text",
  numero: "numeric",
  dinero: "numeric(12,2)",
  fecha: "date",
  fechahora: "timestamptz",
};

function columna(c: Campo) {
  return `  ${c.nombre} ${tipoSql[c.tipo]}${c.obligatorio ? " not null" : ""},`;
}

export default function Sql() {
  const t = `public.${crm.tabla}`;
  const estados = crm.estados.map((e) => `'${e.nombre.replace(/'/g, "''")}'`).join(", ");
  const sql = `create table if not exists ${t} (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users(id),
${crm.campos.map(columna).join("\n")}
  estado text not null default '${crm.estados[0].nombre.replace(/'/g, "''")}'
    check (estado in (${estados}))
);

grant select, insert, update on ${t} to authenticated;
grant select, insert, update, delete on ${t} to service_role;

alter table ${t} enable row level security;

drop policy if exists "ver" on ${t};
drop policy if exists "crear" on ${t};
drop policy if exists "editar" on ${t};

create policy "ver" on ${t} for select to authenticated using (true);
create policy "crear" on ${t} for insert to authenticated with check (true);
create policy "editar" on ${t} for update to authenticated using (true) with check (true);
`;

  return (
    <main className="max-w-3xl mx-auto p-4 space-y-3">
      <h1 className="text-xl font-bold text-gray-900">SQL de tu tabla «{crm.tabla}»</h1>
      <ol className="list-decimal pl-5 text-sm text-gray-700 space-y-1">
        <li>Selecciona todo el texto del recuadro y cópialo.</li>
        <li>En Supabase: SQL Editor, New query, pega y presiona Run.</li>
        <li>Debe decir «Success. No rows returned».</li>
      </ol>
      <pre className="bg-gray-900 text-green-200 rounded-xl p-4 text-xs overflow-x-auto whitespace-pre select-all">
        {sql}
      </pre>
    </main>
  );
}

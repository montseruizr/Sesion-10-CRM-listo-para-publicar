// ============================================================
// LA CONFIGURACIÓN DE TU CRM
// Este es el único archivo que cambias para hacer TU CRM.
// Reglas para "tabla" y "nombre": minúsculas, sin acentos, sin ñ,
// sin espacios (usa guion bajo). Ejemplo: fecha_cita
// ============================================================

export type TipoCampo =
  | "texto"      // texto corto
  | "telefono"   // WhatsApp o teléfono
  | "correo"     // correo electrónico
  | "numero"     // número
  | "dinero"     // cantidad en pesos (se suma en los contadores)
  | "fecha"      // solo fecha
  | "fechahora"  // fecha y hora
  | "notas"      // texto largo
  | "opcion";    // lista para elegir (escribe las opciones)

export type Color = "gris" | "azul" | "amarillo" | "naranja" | "verde" | "morado" | "rojo";

export type Campo = {
  nombre: string;
  etiqueta: string;
  tipo: TipoCampo;
  obligatorio?: boolean;
  opciones?: string[];
  enLista?: boolean; // true = se ve en la lista principal
};

export type Estado = { nombre: string; color: Color };

export type Crm = {
  titulo: string;
  tabla: string;
  registro: string; // cómo se llama UN registro, por ejemplo "cliente"
  campos: Campo[];
  estados: Estado[];
};

// ------------------------------------------------------------
// 1. PROSPECTOS
// ------------------------------------------------------------
export const crmProspectos: Crm = {
  titulo: "Prospectos de Confía Inmuebles",
  tabla: "prospectos",
  registro: "prospecto",
  campos: [
    { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true, enLista: true },
    { nombre: "celular", etiqueta: "Celular", tipo: "telefono", enLista: true },
    { nombre: "correo", etiqueta: "Correo", tipo: "correo" },
    { nombre: "giro", etiqueta: "Giro", tipo: "opcion", opciones: ["Residencial", "Comercial", "Industrial", "Terreno", "Oficinas"] },
    { nombre: "interes", etiqueta: "Interés", tipo: "opcion", opciones: ["Comprar", "Rentar"], enLista: true },
    { nombre: "propiedad_interes", etiqueta: "Propiedad de interés (ID)", tipo: "texto" },
    { nombre: "presupuesto", etiqueta: "Presupuesto", tipo: "dinero" },
    { nombre: "asesor", etiqueta: "Asesor asignado", tipo: "opcion", opciones: ["Andrea Morales", "Jorge Sánchez", "Sofia Herrera"] },
    { nombre: "proximo_contacto", etiqueta: "Próximo contacto", tipo: "fecha" },
    { nombre: "notas", etiqueta: "Notas", tipo: "notas" },
  ],
  estados: [
    { nombre: "Nuevo", color: "gris" },
    { nombre: "Contactado", color: "azul" },
    { nombre: "Interesado", color: "morado" },
    { nombre: "Visita programada", color: "amarillo" },
    { nombre: "En negociación", color: "naranja" },
    { nombre: "Cerrado", color: "verde" },
    { nombre: "Perdido", color: "rojo" },
  ],
};

// ------------------------------------------------------------
// 2. INVENTARIO DE PROPIEDADES
// ------------------------------------------------------------
export const crmPropiedades: Crm = {
  titulo: "Inventario de propiedades",
  tabla: "propiedades",
  registro: "propiedad",
  campos: [
    { nombre: "clave", etiqueta: "ID de propiedad", tipo: "texto", obligatorio: true, enLista: true },
    { nombre: "ubicacion", etiqueta: "Ubicación", tipo: "texto", enLista: true },
    { nombre: "tipo", etiqueta: "Tipo", tipo: "opcion", opciones: ["Residencial", "Comercial", "Industrial", "Terreno", "Oficinas"] },
    { nombre: "operacion", etiqueta: "Operación", tipo: "opcion", opciones: ["Venta", "Renta"], enLista: true },
    { nombre: "superficie", etiqueta: "Superficie (m²)", tipo: "numero" },
    { nombre: "precio", etiqueta: "Precio", tipo: "dinero" },
    { nombre: "asesor", etiqueta: "Asesor a cargo", tipo: "opcion", opciones: ["Andrea Morales", "Jorge Sánchez", "Sofia Herrera"] },
    { nombre: "notas", etiqueta: "Notas", tipo: "notas" },
  ],
  estados: [
    { nombre: "Disponible", color: "verde" },
    { nombre: "Apartada", color: "amarillo" },
    { nombre: "Vendida", color: "gris" },
    { nombre: "Rentada", color: "azul" },
  ],
};

// ------------------------------------------------------------
// 3. SEGUIMIENTO DE PROSPECTOS
// ------------------------------------------------------------
export const crmSeguimientos: Crm = {
  titulo: "Seguimiento de prospectos",
  tabla: "seguimientos",
  registro: "seguimiento",
  campos: [
    { nombre: "prospecto", etiqueta: "Prospecto", tipo: "texto", obligatorio: true, enLista: true },
    { nombre: "actividad", etiqueta: "Actividad", tipo: "opcion", opciones: ["Llamada", "Visita", "WhatsApp"], enLista: true },
    { nombre: "fecha", etiqueta: "Fecha", tipo: "fecha", enLista: true },
    { nombre: "descripcion", etiqueta: "Descripción", tipo: "notas" },
    { nombre: "proximo_contacto", etiqueta: "Próximo contacto", tipo: "fecha" },
  ],
  estados: [
    { nombre: "Pendiente", color: "gris" },
    { nombre: "Solicita info", color: "azul" },
    { nombre: "Quiere propuesta", color: "verde" },
    { nombre: "Sin interés", color: "rojo" },
  ],
};

// ------------------------------------------------------------
// 4. ADMINISTRACIÓN DE ASESORES
// ------------------------------------------------------------
export const crmAsesores: Crm = {
  titulo: "Administración de asesores",
  tabla: "asesores",
  registro: "asesor",
  campos: [
    { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true, enLista: true },
    { nombre: "celular", etiqueta: "Celular", tipo: "telefono", enLista: true },
    { nombre: "correo", etiqueta: "Correo", tipo: "correo", enLista: true },
    { nombre: "propiedades", etiqueta: "Propiedades a cargo", tipo: "numero" },
    { nombre: "ventas", etiqueta: "Ventas", tipo: "numero" },
    { nombre: "rentas", etiqueta: "Rentas", tipo: "numero" },
    { nombre: "fecha_ingreso", etiqueta: "Fecha de ingreso", tipo: "fecha" },
    { nombre: "notas", etiqueta: "Notas", tipo: "notas" },
  ],
  estados: [
    { nombre: "Activo", color: "verde" },
    { nombre: "Inactivo", color: "gris" },
  ],
};

// ------------------------------------------------------------
// 5. GASTOS DE PROPIEDAD
// ------------------------------------------------------------
export const crmGastos: Crm = {
  titulo: "Gastos de propiedad",
  tabla: "gastos",
  registro: "gasto",
  campos: [
    { nombre: "concepto", etiqueta: "Concepto", tipo: "texto", obligatorio: true, enLista: true },
    { nombre: "fecha", etiqueta: "Fecha", tipo: "fecha", enLista: true },
    { nombre: "propiedad", etiqueta: "Propiedad (ID)", tipo: "texto" },
    { nombre: "monto", etiqueta: "Monto", tipo: "dinero", enLista: true },
    { nombre: "categoria", etiqueta: "Categoría", tipo: "opcion", opciones: ["Publicidad", "Lonas", "Anuncio", "Mantenimiento", "Trámites", "Otro"] },
    { nombre: "notas", etiqueta: "Notas", tipo: "notas" },
  ],
  estados: [
    { nombre: "Pendiente", color: "amarillo" },
    { nombre: "Pagado", color: "verde" },
  ],
};
export const crm = crmProspectos;



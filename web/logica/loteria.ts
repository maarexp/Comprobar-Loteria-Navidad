/**
 * Lógica compartida (servidor y navegador) del comprobador de la Lotería de Navidad.
 *
 * La fuente de datos devuelve, por cada número premiado, el importe por BILLETE
 * (10 décimos). Aquí todo se expresa en euros por DÉCIMO.
 */

export const PRECIO_DECIMO = 20;
export const MAX_NUMEROS = 100;

/**
 * Estados de la fuente:
 * 0 = no ha comenzado · 1 = en curso · 2 = terminado (lista provisional)
 * 3 = terminado (hay lista oficial en PDF) · 4 = terminado (lista basada en la oficial)
 */
export type EstadoSorteo = 0 | 1 | 2 | 3 | 4;

export interface InfoSorteo {
  /** Estado que informa la fuente, o null si no se reconoce */
  estado: EstadoSorteo | null;
  /** Hay resultados con los que comprobar (sorteo en curso o terminado) */
  hayDatos: boolean;
  /** Año del sorteo al que pertenecen los resultados */
  anio: number | null;
  /** Año natural actual en España */
  anioEnCurso: number;
  /** Última actualización de la fuente (ISO) */
  actualizado: string | null;
  /** Momento de la consulta (ISO) */
  consultado: string;
}

export interface ResultadoNumero {
  numero: string;
  /** Euros por décimo (importe bruto). 0 = sin premio */
  premio: number;
}

export interface RespuestaResultados {
  sorteo: InfoSorteo;
  resultados: ResultadoNumero[];
  principales?: ResultadoNumero[];
}

/* ------------------------------------------------------------------ */
/* Números                                                             */
/* ------------------------------------------------------------------ */

/** Devuelve el número con 5 cifras, o null si no es válido */
export function normalizarNumero(texto: string): string | null {
  const limpio = texto.trim();
  return /^\d{1,5}$/.test(limpio) ? limpio.padStart(5, "0") : null;
}

/** Separa una entrada libre ("12345, 678 00048") en trozos */
export function separarEntrada(texto: string): string[] {
  return texto.split(/[\s,;]+/).filter(Boolean);
}

/* ------------------------------------------------------------------ */
/* Fechas del sorteo                                                   */
/* ------------------------------------------------------------------ */

/** El sorteo empieza el 22 de diciembre a las 9:00 en Madrid (CET = UTC+1) */
export function inicioSorteo(anio: number): Date {
  return new Date(Date.UTC(anio, 11, 22, 8, 0, 0));
}

/** Próximo inicio de sorteo a partir de `ahora` */
export function proximoSorteo(ahora: Date = new Date()): Date {
  const anio = ahora.getUTCFullYear();
  const esteAnio = inicioSorteo(anio);
  return ahora < esteAnio ? esteAnio : inicioSorteo(anio + 1);
}

export function anioEnMadrid(fecha: Date): number {
  return Number(
    new Intl.DateTimeFormat("en", { timeZone: "Europe/Madrid", year: "numeric" }).format(fecha),
  );
}

/** Año explícito en el mismo payload que los premios; nunca se deduce de una cabecera HTTP. */
export function leerAnioFuente(valor: unknown): number | null {
  const texto = typeof valor === "number" || typeof valor === "string" ? String(valor) : "";
  return /^20\d{2}$/.test(texto) ? Number(texto) : null;
}

export function evaluarResultados(
  estado: EstadoSorteo | null,
  anio: number | null,
  ahora: Date,
): Pick<InfoSorteo, "estado" | "anio" | "anioEnCurso" | "hayDatos"> {
  const anioEnCurso = anioEnMadrid(ahora);
  if (ahora < inicioSorteo(anioEnCurso)) {
    return { estado: 0, anio, anioEnCurso, hayDatos: false };
  }
  return {
    estado,
    anio,
    anioEnCurso,
    hayDatos: estado !== null && estado >= 1 && anio === anioEnCurso,
  };
}

/** Los datos corresponden al sorteo de este año (lo que importa en directo) */
export function esDelAnioEnCurso(sorteo: InfoSorteo): boolean {
  return sorteo.hayDatos && sorteo.anio === sorteo.anioEnCurso;
}

export function enDirecto(sorteo: InfoSorteo | null): boolean {
  return !!sorteo && sorteo.estado === 1 && esDelAnioEnCurso(sorteo);
}

/** Un cero durante el sorteo indica ausencia provisional, no un veredicto. */
export function estadoNumero(sorteo: InfoSorteo | null, premio: number): "pendiente" | "premiado" | "sin-premio" {
  if (!sorteo || !esDelAnioEnCurso(sorteo) || sorteo.estado === null || sorteo.estado === 0) return "pendiente";
  if (premio > 0) return "premiado";
  return enDirecto(sorteo) ? "pendiente" : "sin-premio";
}

export function textoEstado(sorteo: InfoSorteo): string {
  if (!sorteo.hayDatos && sorteo.estado !== 0) {
    return `Pendiente · Resultados de ${sorteo.anioEnCurso} sin verificar`;
  }
  switch (sorteo.estado) {
    case 0:
      return `El sorteo de ${sorteo.anioEnCurso} aún no ha comenzado`;
    case 1:
      return `En directo · Sorteo de ${sorteo.anio}`;
    case 2:
      return `Sorteo de ${sorteo.anio} terminado · lista provisional`;
    case 3:
      return `Sorteo de ${sorteo.anio} terminado · lista oficial publicada`;
    case 4:
      return `Sorteo de ${sorteo.anio} terminado · lista oficial`;
    default:
      return "Estado del sorteo desconocido";
  }
}

/* ------------------------------------------------------------------ */
/* Premios                                                             */
/* ------------------------------------------------------------------ */

export type NivelPremio = "nada" | "reintegro" | "menor" | "grande" | "gordo";

export interface CategoriaPremio {
  nivel: NivelPremio;
  etiqueta: string;
  detalle: string;
}

/** Clasifica el importe por décimo en la categoría principal del premio */
export function clasificarPremio(premio: number): CategoriaPremio {
  if (premio <= 0) return { nivel: "nada", etiqueta: "Sin premio", detalle: "" };
  if (premio >= 400_000)
    return { nivel: "gordo", etiqueta: "El Gordo", detalle: "Primer premio" };
  if (premio >= 125_000)
    return { nivel: "grande", etiqueta: "Segundo premio", detalle: "" };
  if (premio >= 50_000) return { nivel: "grande", etiqueta: "Tercer premio", detalle: "" };
  if (premio >= 20_000) return { nivel: "grande", etiqueta: "Cuarto premio", detalle: "" };
  if (premio >= 6_000) return { nivel: "grande", etiqueta: "Quinto premio", detalle: "" };
  if (premio === PRECIO_DECIMO)
    return { nivel: "reintegro", etiqueta: "Reintegro", detalle: "Recuperas lo jugado" };
  return {
    nivel: "menor",
    etiqueta: "Premio",
    detalle: "Pedrea, aproximación, centena o terminación",
  };
}

const ORDEN_NIVEL: Record<NivelPremio, number> = {
  nada: 0,
  reintegro: 1,
  menor: 2,
  grande: 3,
  gordo: 4,
};

export function nivelMaximo(premios: number[]): NivelPremio {
  return premios
    .map((p) => clasificarPremio(p).nivel)
    .reduce<NivelPremio>((max, n) => (ORDEN_NIVEL[n] > ORDEN_NIVEL[max] ? n : max), "nada");
}

export function esNivelAlto(nivel: NivelPremio): boolean {
  return ORDEN_NIVEL[nivel] >= ORDEN_NIVEL.grande;
}

const formatoEuros = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export function formatearEuros(importe: number): string {
  return formatoEuros.format(importe);
}

const formatoHora = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZone: "Europe/Madrid",
});

export function formatearHora(fecha: Date): string {
  return formatoHora.format(fecha);
}

export function haceCuanto(iso: string, ahora: Date = new Date()): string {
  const segundos = Math.max(0, Math.round((ahora.getTime() - new Date(iso).getTime()) / 1000));
  if (segundos < 60) return "hace unos segundos";
  const minutos = Math.round(segundos / 60);
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 48) return `hace ${horas} h`;
  const dias = Math.round(horas / 24);
  return `hace ${dias} días`;
}

export const principales = [
  ["El Gordo", 400000, 1], ["Segundo", 125000, 1], ["Tercero", 50000, 1],
  ["Cuartos", 20000, 2], ["Quintos", 6000, 8],
] as const;

export function extraerPrincipales(premios: Map<string, number>): ResultadoNumero[] {
  return Array.from(premios, ([numero, premio]) => ({ numero, premio }))
    .filter(({ premio }) => premio >= 6000)
    .sort((a, b) => b.premio - a.premio || a.numero.localeCompare(b.numero));
}

/**
 * Acceso (solo servidor) a la API pública de resultados de Pablo Clemente Pérez.
 * Se cachea en memoria unos segundos para no saturar la fuente.
 */
import { leerAnioFuente, type EstadoSorteo } from "./loteria";

const URL_FUENTE = "https://api-loteria.pabloclementeperez.com/output/LoteriaNavidad.json";
const VIDA_CACHE_MS = 20_000;
/** La fuente se sirve con caché CDN de 10 min: el parámetro por tramos de 30 s la refresca */
const TRAMO_MS = 30_000;

export interface DatosFuente {
  estado: EstadoSorteo | null;
  anio: number | null;
  /** número de 5 cifras → euros por décimo */
  premios: Map<string, number>;
  ultimaModificacion: Date | null;
}

let memoria: { instante: number; datos: DatosFuente } | null = null;
let descargaEnCurso: Promise<DatosFuente> | null = null;

export async function obtenerDatos(): Promise<DatosFuente> {
  if (memoria && Date.now() - memoria.instante < VIDA_CACHE_MS) return memoria.datos;

  if (!descargaEnCurso) {
    descargaEnCurso = descargar()
      .then((datos) => {
        memoria = { instante: Date.now(), datos };
        return datos;
      })
      .finally(() => {
        descargaEnCurso = null;
      });
  }
  return descargaEnCurso;
}

async function descargar(): Promise<DatosFuente> {
  const tramo = Math.floor(Date.now() / TRAMO_MS);
  const respuesta = await fetch(`${URL_FUENTE}?t=${tramo}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (compatible; ComprobadorLoteriaNavidad/1.0)",
    },
    signal: AbortSignal.timeout(8_000),
  });

  if (!respuesta.ok) throw new Error(`La fuente respondió ${respuesta.status}`);

  const json = (await respuesta.json()) as Record<string, unknown>;

  const estadoNumero = typeof json.status === "string" && /^[0-4]$/.test(json.status)
    ? Number(json.status)
    : json.status;
  const estado = typeof estadoNumero === "number" && [0, 1, 2, 3, 4].includes(estadoNumero) ? (estadoNumero as EstadoSorteo) : null;

  const premios = new Map<string, number>();
  for (const [clave, valor] of Object.entries(json)) {
    if (!/^\d{1,5}$/.test(clave)) continue;
    const porBillete = Number(valor);
    if (Number.isFinite(porBillete) && porBillete > 0) {
      premios.set(clave.padStart(5, "0"), Math.floor(porBillete / 10));
    }
  }

  const cabecera = respuesta.headers.get("last-modified");
  const fecha = cabecera ? new Date(cabecera) : null;

  return {
    estado,
    anio: leerAnioFuente(json.year),
    premios,
    ultimaModificacion: fecha && !Number.isNaN(fecha.getTime()) ? fecha : null,
  };
}

import { NextResponse, type NextRequest } from "next/server";
import { obtenerDatos } from "@/logica/fuente";
import {
  MAX_NUMEROS,
  anioDeLosDatos,
  anioEnMadrid,
  normalizarNumero,
  separarEntrada,
  type InfoSorteo,
  type RespuestaResultados,
} from "@/logica/loteria";

export const dynamic = "force-dynamic";

function error(mensaje: string, estado: number) {
  return NextResponse.json(
    { error: mensaje },
    { status: estado, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * GET /api/resultados?numeros=12345,00048
 * Devuelve el estado del sorteo y, por cada número, el premio en euros por décimo.
 * Sin `numeros` devuelve solo el estado del sorteo.
 */
export async function GET(peticion: NextRequest) {
  const crudos = separarEntrada(peticion.nextUrl.searchParams.get("numeros") ?? "");

  if (crudos.length > MAX_NUMEROS) {
    return error(`Puedes comprobar como máximo ${MAX_NUMEROS} números a la vez.`, 400);
  }

  const numeros: string[] = [];
  for (const crudo of crudos) {
    const numero = normalizarNumero(crudo);
    if (!numero) {
      return error(`«${crudo.slice(0, 12)}» no es un número válido (de 1 a 5 cifras).`, 400);
    }
    if (!numeros.includes(numero)) numeros.push(numero);
  }

  try {
    const datos = await obtenerDatos();
    const ahora = new Date();
    const hayDatos = datos.estado !== null && datos.estado >= 1;

    const sorteo: InfoSorteo = {
      estado: datos.estado,
      hayDatos,
      anio: hayDatos ? anioDeLosDatos(datos.estado, datos.ultimaModificacion, ahora) : null,
      anioEnCurso: anioEnMadrid(ahora),
      actualizado: datos.ultimaModificacion?.toISOString() ?? null,
      consultado: ahora.toISOString(),
    };

    const cuerpo: RespuestaResultados = {
      sorteo,
      resultados: numeros.map((numero) => ({
        numero,
        premio: hayDatos ? (datos.premios.get(numero) ?? 0) : 0,
      })),
    };

    return NextResponse.json(cuerpo, {
      headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" },
    });
  } catch {
    return error(
      "No se pudo conectar con la fuente de resultados. Inténtalo de nuevo en unos segundos.",
      502,
    );
  }
}

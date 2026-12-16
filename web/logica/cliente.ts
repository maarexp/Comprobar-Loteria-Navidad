import type { RespuestaResultados } from "./loteria";

/** Consulta la API propia. Sin números devuelve solo el estado del sorteo. */
export async function consultarResultados(numeros: string[] = []): Promise<RespuestaResultados> {
  const consulta = numeros.length ? `?numeros=${encodeURIComponent(numeros.join(","))}` : "";

  let respuesta: Response;
  try {
    respuesta = await fetch(`/api/resultados${consulta}`, { cache: "no-store" });
  } catch {
    throw new Error("Sin conexión. Revisa tu conexión a Internet.");
  }

  const cuerpo = (await respuesta.json().catch(() => null)) as
    | (RespuestaResultados & { error?: string })
    | null;

  if (!respuesta.ok || !cuerpo || cuerpo.error) {
    throw new Error(cuerpo?.error ?? "No se pudieron obtener los resultados.");
  }
  return cuerpo;
}

export function esperar(ms: number): Promise<void> {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

export function prefiereMenosMovimiento(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

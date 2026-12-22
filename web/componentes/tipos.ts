import type { NivelPremio, ResultadoNumero } from "@/logica/loteria";

export type Pestana = "uno" | "varios" | "directo" | "premios";

export interface DatosCelebracion {
  premios: ResultadoNumero[];
  anio: number | null;
  origen: Pestana;
}

export interface Celebracion extends DatosCelebracion {
  nivel: NivelPremio;
}

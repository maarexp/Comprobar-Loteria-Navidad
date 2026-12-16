"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Snowflake } from "lucide-react";
import { cls, vars } from "@/logica/estilo";

export type EstadoDecimo = "normal" | "premiado" | "sin-premio";

interface PropsDecimo {
  anio: number;
  estado: EstadoDecimo;
  children: ReactNode;
}

/** Décimo de lotería ilustrado: papel crema, matriz perforada y sello al premiar */
export function Decimo({ anio, estado, children }: PropsDecimo) {
  return (
    <div className={cls("decimo", `decimo--${estado}`)}>
      <div className="decimo__matriz" aria-hidden="true">
        <span>Sorteo de Navidad</span>
      </div>
      <div className="decimo__cuerpo">
        <Snowflake className="decimo__marca" aria-hidden="true" />
        <div className="decimo__cabecera">
          <span>Sorteo Extraordinario de Navidad</span>
          <span>22 · XII · {anio}</span>
        </div>
        <div className="decimo__numero">{children}</div>
        <div className="decimo__pie">
          <span>Un décimo</span>
          <span className="decimo__precio">20 €</span>
        </div>
      </div>
      {estado === "premiado" && (
        <div className="decimo__sello" aria-hidden="true">
          Premiado
        </div>
      )}
    </div>
  );
}

interface PropsRanuras {
  valor: string;
  girando: boolean;
  /** Cambia para lanzar la animación de aterrizaje */
  aterrizaje: number;
  indiceActivo: number | null;
}

const azarDigitos = () => Array.from({ length: 5 }, () => String(Math.floor(Math.random() * 10)));

/** Las cinco cifras del décimo. Mientras se consulta, giran como un bombo. */
export function Ranuras({ valor, girando, aterrizaje, indiceActivo }: PropsRanuras) {
  const [aleatorios, setAleatorios] = useState<string[]>(["0", "0", "0", "0", "0"]);

  useEffect(() => {
    if (!girando) return;
    const id = window.setInterval(() => setAleatorios(azarDigitos()), 70);
    return () => window.clearInterval(id);
  }, [girando]);

  return (
    <div
      className={cls("ranuras", girando && "ranuras--girando", aterrizaje > 0 && "ranuras--aterriza")}
      aria-hidden="true"
    >
      {Array.from({ length: 5 }, (_, i) => {
        const digito = girando ? aleatorios[i] : (valor[i] ?? "");
        return (
          <span
            key={i}
            className={cls("ranura", !girando && indiceActivo === i && "ranura--activa")}
            style={vars({ "--i": i })}
          >
            {digito ? (
              <span key={girando ? "giro" : `${aterrizaje}-${digito}`} className="ranura__digito">
                {digito}
              </span>
            ) : (
              <span className="ranura__hueco" />
            )}
          </span>
        );
      })}
    </div>
  );
}

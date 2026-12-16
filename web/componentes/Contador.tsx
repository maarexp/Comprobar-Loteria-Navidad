"use client";

import { useEffect, useState } from "react";
import { formatearEuros } from "@/logica/loteria";
import { prefiereMenosMovimiento } from "@/logica/cliente";

/** Importe que sube desde 0 hasta `valor` (salida exponencial) */
export function Contador({ valor }: { valor: number }) {
  const [mostrado, setMostrado] = useState(0);

  useEffect(() => {
    if (prefiereMenosMovimiento()) {
      setMostrado(valor);
      return;
    }
    const duracion = valor >= 100_000 ? 2200 : valor >= 1_000 ? 1600 : 900;
    const inicio = performance.now();
    let animacion = 0;
    const paso = (t: number) => {
      const progreso = Math.min(1, (t - inicio) / duracion);
      const suavizado = 1 - Math.pow(2, -10 * progreso);
      setMostrado(progreso >= 1 ? valor : Math.round(valor * suavizado));
      if (progreso < 1) animacion = requestAnimationFrame(paso);
    };
    animacion = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(animacion);
  }, [valor]);

  return (
    <>
      <span aria-hidden="true">{formatearEuros(mostrado)}</span>
      <span className="solo-lector">{formatearEuros(valor)}</span>
    </>
  );
}

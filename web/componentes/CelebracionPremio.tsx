"use client";

import { useEffect, useRef } from "react";
import { Star } from "lucide-react";
import { clasificarPremio, formatearEuros } from "@/logica/loteria";
import { cls } from "@/logica/estilo";
import type { Celebracion } from "./tipos";

/** Ventana de celebración a pantalla completa para premios grandes y avisos en directo */
export function CelebracionPremio({
  datos,
  onCerrar,
}: {
  datos: Celebracion | null;
  onCerrar: () => void;
}) {
  const botonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!datos) return;
    const anterior = document.activeElement as HTMLElement | null;
    botonRef.current?.focus();

    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      if (e.key === "Tab") {
        // único elemento enfocable: el foco se queda en el botón
        e.preventDefault();
        botonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", alPulsar);
    return () => {
      window.removeEventListener("keydown", alPulsar);
      anterior?.focus?.();
    };
  }, [datos, onCerrar]);

  if (!datos) return null;

  const principal = datos.premios.reduce((max, p) => (p.premio > max.premio ? p : max));
  const categoria = clasificarPremio(principal.premio);
  const total = datos.premios.reduce((suma, p) => suma + p.premio, 0);
  const titulo =
    datos.nivel === "gordo"
      ? "¡El Gordo!"
      : datos.premios.length > 1
        ? "¡Tienes premios!"
        : `¡${categoria.etiqueta}!`;

  return (
    <div
      className="celebracion"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebracion-titulo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="celebracion__rayos" aria-hidden="true" />
      <div className={cls("celebracion__tarjeta", `celebracion__tarjeta--${datos.nivel}`)}>
        <div className="celebracion__estrella" aria-hidden="true">
          <Star />
        </div>
        <p className="celebracion__antetitulo">
          {datos.origen === "directo" ? "¡Acaba de salir!" : "¡Enhorabuena!"}
        </p>
        <h2 id="celebracion-titulo" className="celebracion__titulo">
          {titulo}
        </h2>
        <ul className="celebracion__lista">
          {datos.premios.map((p) => (
            <li key={p.numero}>
              <span className="celebracion__numero">{p.numero}</span>
              <span className="celebracion__importe">
                {formatearEuros(p.premio)} <small>por décimo</small>
              </span>
            </li>
          ))}
        </ul>
        {datos.premios.length > 1 && (
          <p className="celebracion__total">
            Total: <strong>{formatearEuros(total)}</strong> con un décimo de cada
          </p>
        )}
        <p className="celebracion__nota">
          {datos.anio ? `Sorteo de ${datos.anio} · ` : ""}Importes brutos. Comprueba siempre la lista
          oficial.
        </p>
        <button ref={botonRef} type="button" className="boton boton--oro boton--grande" onClick={onCerrar}>
          ¡Genial!
        </button>
      </div>
    </div>
  );
}

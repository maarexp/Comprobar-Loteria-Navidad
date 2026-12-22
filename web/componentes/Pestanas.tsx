"use client";

import { useRef, type KeyboardEvent } from "react";
import { Layers, Radio, Trophy, Ticket, type LucideIcon } from "lucide-react";
import { cls, vars } from "@/logica/estilo";
import type { Pestana } from "./tipos";

const PESTANAS: Array<{ id: Pestana; largo: string; corto: string; Icono: LucideIcon }> = [
  { id: "uno", largo: "Comprobar décimo", corto: "Uno", Icono: Ticket },
  { id: "varios", largo: "Varios décimos", corto: "Varios", Icono: Layers },
  { id: "directo", largo: "En directo", corto: "Directo", Icono: Radio },
  { id: "premios", largo: "Premios", corto: "Premios", Icono: Trophy },
];

export function Pestanas({
  activa,
  onCambiar,
  monitoreando,
}: {
  activa: Pestana;
  onCambiar: (p: Pestana) => void;
  monitoreando: boolean;
}) {
  const botones = useRef<Array<HTMLButtonElement | null>>([]);
  const indice = PESTANAS.findIndex((p) => p.id === activa);

  const alPulsar = (e: KeyboardEvent) => {
    let destino: number | null = null;
    if (e.key === "ArrowRight") destino = (indice + 1) % PESTANAS.length;
    else if (e.key === "ArrowLeft") destino = (indice - 1 + PESTANAS.length) % PESTANAS.length;
    else if (e.key === "Home") destino = 0;
    else if (e.key === "End") destino = PESTANAS.length - 1;
    if (destino === null) return;
    e.preventDefault();
    onCambiar(PESTANAS[destino].id);
    botones.current[destino]?.focus();
  };

  return (
    <div
      className="pestanas"
      role="tablist"
      aria-label="Modo de comprobación"
      style={vars({ "--indice": indice })}
      onKeyDown={alPulsar}
    >
      <span className="pestanas__indicador" aria-hidden="true" />
      {PESTANAS.map(({ id, largo, corto, Icono }, i) => (
        <button
          key={id}
          ref={(el) => {
            botones.current[i] = el;
          }}
          type="button"
          role="tab"
          id={`pestana-${id}`}
          aria-controls={`panel-${id}`}
          aria-selected={activa === id}
          tabIndex={activa === id ? 0 : -1}
          className={cls("pestana", activa === id && "pestana--activa")}
          onClick={() => onCambiar(id)}
        >
          <Icono aria-hidden="true" />
          <span className="pestana__largo">{largo}</span>
          <span className="pestana__corto">{corto}</span>
          {id === "directo" && monitoreando && (
            <span className="punto-vivo pestana__vivo" role="img" aria-label="seguimiento activo" />
          )}
        </button>
      ))}
    </div>
  );
}

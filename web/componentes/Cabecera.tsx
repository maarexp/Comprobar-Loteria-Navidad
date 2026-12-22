"use client";

import { useEffect, useState } from "react";
import { Radio, Sparkles } from "lucide-react";
import {
  enDirecto,
  formatearHora,
  inicioSorteo,
  proximoSorteo,
  textoEstado,
  type InfoSorteo,
} from "@/logica/loteria";
import { cls, vars } from "@/logica/estilo";

function EstadoSorteo({
  sorteo,
  onIrADirecto,
}: {
  sorteo: InfoSorteo | null;
  onIrADirecto: () => void;
}) {
  if (!sorteo) {
    return (
      <p className="estado estado--cargando">
        <span className="estado__punto" aria-hidden="true" /> Consultando el estado del sorteo…
      </p>
    );
  }

  const directo = enDirecto(sorteo);
  const reciente =
    sorteo.actualizado && Date.now() - new Date(sorteo.actualizado).getTime() < 48 * 3600_000;

  return (
    <div className="estado-fila">
      <p
        className={cls(
          "estado",
          directo && "estado--directo",
          (sorteo.estado === 0 || !sorteo.hayDatos) && "estado--espera",
        )}
      >
        <span className="estado__punto" aria-hidden="true" />
        {textoEstado(sorteo)}
      </p>
      <p className="estado__actualizado">
        Última consulta · {formatearHora(new Date(sorteo.consultado))}
        <br />
        Datos de la fuente · {reciente && sorteo.actualizado ? formatearHora(new Date(sorteo.actualizado)) : "sin hora reciente"}
      </p>
      {directo && (
        <button type="button" className="boton boton--rojo" onClick={onIrADirecto}>
          <Radio aria-hidden="true" /> Seguir en directo
        </button>
      )}
    </div>
  );
}

function Unidad({ valor, etiqueta }: { valor: number; etiqueta: string }) {
  const texto = String(valor).padStart(2, "0");
  return (
    <div className="unidad">
      <span className="unidad__valor">
        {texto.split("").map((cifra, i) => (
          <span key={`${i}-${cifra}`} className="unidad__cifra">
            {cifra}
          </span>
        ))}
      </span>
      <span className="unidad__etiqueta">{etiqueta}</span>
    </div>
  );
}

const DIA = 86_400_000;
const HORA = 3_600_000;

function CuentaAtras() {
  const [ahora, setAhora] = useState<number | null>(null);

  useEffect(() => {
    setAhora(Date.now());
    const id = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (ahora === null) return <div className="cuenta cuenta--reservada" aria-hidden="true" />;

  const fecha = new Date(ahora);
  const inicioHoy = inicioSorteo(fecha.getUTCFullYear()).getTime();
  if (ahora >= inicioHoy && ahora < inicioHoy + 8 * HORA) {
    return (
      <div className="cuenta cuenta--hoy">
        <p className="cuenta__titulo">¡Hoy es el sorteo!</p>
        <p className="cuenta__hoy">Esperando los primeros resultados…</p>
      </div>
    );
  }

  const objetivo = proximoSorteo(fecha);
  const diferencia = Math.max(0, objetivo.getTime() - ahora);
  const dias = Math.floor(diferencia / DIA);
  const horas = Math.floor(diferencia / HORA) % 24;
  const minutos = Math.floor(diferencia / 60_000) % 60;
  const segundos = Math.floor(diferencia / 1000) % 60;
  const anio = objetivo.getUTCFullYear();

  return (
    <div
      className="cuenta"
      role="timer"
      aria-label={`Faltan ${dias} días, ${horas} horas y ${minutos} minutos para el sorteo de ${anio}`}
    >
      <p className="cuenta__titulo">Faltan para el sorteo de {anio}</p>
      <div className="cuenta__unidades" aria-hidden="true">
        <Unidad valor={dias} etiqueta={dias === 1 ? "día" : "días"} />
        <Unidad valor={horas} etiqueta="horas" />
        <Unidad valor={minutos} etiqueta="min" />
        <Unidad valor={segundos} etiqueta="seg" />
      </div>
    </div>
  );
}

export function Cabecera({
  sorteo,
  onIrADirecto,
}: {
  sorteo: InfoSorteo | null;
  onIrADirecto: () => void;
}) {
  return (
    <header className="cabecera">
      <p className="cabecera__antetitulo entrada">
        <Sparkles aria-hidden="true" />
        Sorteo Extraordinario · 22 de diciembre
        <Sparkles aria-hidden="true" />
      </p>
      <h1 className="titulo entrada" style={vars({ "--retardo": "80ms" })}>
        <span className="titulo__linea">Lotería</span>
        <span className="titulo__linea titulo__linea--grande">de Navidad</span>
      </h1>
      <p className="cabecera__subtitulo entrada" style={vars({ "--retardo": "160ms" })}>
        Comprueba tus décimos al instante y sigue el sorteo en directo: sonarán las campanas en
        cuanto te toque.
      </p>
      <div className="cabecera__estado entrada" style={vars({ "--retardo": "240ms" })}>
        <EstadoSorteo sorteo={sorteo} onIrADirecto={onIrADirecto} />
        {!enDirecto(sorteo) && <CuentaAtras />}
      </div>
    </header>
  );
}

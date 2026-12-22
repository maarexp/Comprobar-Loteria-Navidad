"use client";

import { useTransicion } from "@/logica/actualizar";

import { useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import {
  clasificarPremio,
  enDirecto,
  estadoNumero,
  formatearEuros,
  type InfoSorteo,
  type ResultadoNumero,
} from "@/logica/loteria";
import { consultarResultados } from "@/logica/cliente";
import { desbloquearAudio, sonarSinPremio } from "@/logica/sonido";
import { cls, vars } from "@/logica/estilo";
import { EditorNumeros } from "./EditorNumeros";
import { NotaAnio, ResultadoEspera } from "./Resultados";
import type { DatosCelebracion } from "./tipos";

interface Props {
  numeros: string[];
  onCambiarNumeros: (numeros: string[]) => void;
  sonido: boolean;
  onSorteo: (sorteo: InfoSorteo) => void;
  onCelebrar: (datos: DatosCelebracion) => void;
  onIrADirecto: () => void;
}

interface Comprobacion {
  lista: ResultadoNumero[];
  sorteo: InfoSorteo;
  vez: number;
}

export function ComprobarVarios({
  numeros,
  onCambiarNumeros,
  sonido,
  onSorteo,
  onCelebrar,
  onIrADirecto,
}: Props) {
  const [cargando, setCargando] = useState(false);
  useTransicion("varios", () => null, () => {}, cargando);
  const [comprobacion, setComprobacion] = useState<Comprobacion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const comprobar = async () => {
    if (cargando) return;
    if (!numeros.length) {
      setError("Añade al menos un número a la lista.");
      return;
    }
    desbloquearAudio();
    setCargando(true);
    setError(null);
    try {
      const respuesta = await consultarResultados(numeros);
      onSorteo(respuesta.sorteo);
      // Premiados primero, de mayor a menor premio; el resto en el orden de la lista
      const lista = [...respuesta.resultados].sort((a, b) => b.premio - a.premio);
      setComprobacion((previa) => ({ lista, sorteo: respuesta.sorteo, vez: (previa?.vez ?? 0) + 1 }));

      if (respuesta.sorteo.hayDatos) {
        const premiados = lista.filter((r) => r.premio > 0);
        if (premiados.length) {
          onCelebrar({ premios: premiados, anio: respuesta.sorteo.anio, origen: "varios" });
        } else if (sonido && lista.length > 0 && lista.every((r) => estadoNumero(respuesta.sorteo, r.premio) === "sin-premio")) {
          sonarSinPremio();
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron comprobar los números.");
    } finally {
      setCargando(false);
    }
  };

  const premiados = comprobacion?.lista.filter((r) => r.premio > 0) ?? [];
  const total = premiados.reduce((suma, r) => suma + r.premio, 0);

  return (
    <div className="modo">
      <p className="modo__intro">
        Añade todos tus décimos y compruébalos de una vez. La lista se guarda en este navegador y la
        comparte el modo en directo.
      </p>

      <EditorNumeros
        id="numeros-varios"
        numeros={numeros}
        onCambiar={onCambiarNumeros}
        onEnviar={() => void comprobar()}
      />

      <div className="modo__acciones">
        <button
          type="button"
          className="boton boton--oro boton--grande"
          disabled={cargando || !numeros.length}
          onClick={() => void comprobar()}
        >
          {cargando ? (
            <>
              <LoaderCircle className="girar" aria-hidden="true" /> Comprobando…
            </>
          ) : (
            <>
              <Search aria-hidden="true" />
              {numeros.length === 0
                ? "Comprobar décimos"
                : numeros.length === 1
                  ? "Comprobar 1 décimo"
                  : `Comprobar ${numeros.length} décimos`}
            </>
          )}
        </button>
      </div>

      <p className="error error--centrado" aria-live="polite">
        {error}
      </p>

      <div aria-live="polite">
        {comprobacion &&
          (comprobacion.sorteo.hayDatos ? (
            <section key={comprobacion.vez} className="varios" aria-label="Resultados">
              <dl className="resumen">
                <div className="dato">
                  <dt className="dato__etiqueta">Comprobados</dt>
                  <dd className="dato__valor">{comprobacion.lista.length}</dd>
                </div>
                <div className={cls("dato", premiados.length > 0 && "dato--oro")}>
                  <dt className="dato__etiqueta">Premiados</dt>
                  <dd className="dato__valor">{premiados.length}</dd>
                </div>
                {!enDirecto(comprobacion.sorteo) && (
                  <div className="dato">
                    <dt className="dato__etiqueta">Sin premio</dt>
                    <dd className="dato__valor">{comprobacion.lista.length - premiados.length}</dd>
                  </div>
                )}
                <div className={cls("dato", total > 0 && "dato--oro")}>
                  <dt className="dato__etiqueta">Total por décimo</dt>
                  <dd className="dato__valor">{formatearEuros(total)}</dd>
                </div>
              </dl>

              <ul className="minis">
                {comprobacion.lista.map((r, i) => {
                  const categoria = clasificarPremio(r.premio);
                  const estado = estadoNumero(comprobacion.sorteo, r.premio);
                  return (
                    <li
                      key={r.numero}
                      className={cls("mini", estado === "premiado" ? `mini--premiado mini--${categoria.nivel}` : estado === "sin-premio" && "mini--nada")}
                      style={vars({ "--retardo": `${Math.min(i * 40, 480)}ms` })}
                    >
                      <span className="mini__numero">{r.numero}</span>
                      {r.premio > 0 ? (
                        <>
                          <span className="mini__premio">{formatearEuros(r.premio)}</span>
                          <span className="mini__etiqueta">{categoria.etiqueta}</span>
                        </>
                      ) : (
                        <span className="mini__premio">{estado === "pendiente" ? "Aún no figura" : "Sin premio"}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              <NotaAnio sorteo={comprobacion.sorteo} />
            </section>
          ) : (
            <ResultadoEspera sorteo={comprobacion.sorteo} onIrADirecto={onIrADirecto} />
          ))}
      </div>
    </div>
  );
}

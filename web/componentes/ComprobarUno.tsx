"use client";

import { useTransicion } from "@/logica/actualizar";

import { useRef, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import { estadoNumero, normalizarNumero, type InfoSorteo } from "@/logica/loteria";
import { consultarResultados, esperar, prefiereMenosMovimiento } from "@/logica/cliente";
import { desbloquearAudio, sonarSinPremio } from "@/logica/sonido";
import { Decimo, Ranuras, type EstadoDecimo } from "./Decimo";
import { ResultadoEspera, ResultadoUno } from "./Resultados";
import type { DatosCelebracion } from "./tipos";

interface Props {
  sorteo: InfoSorteo | null;
  sonido: boolean;
  onSorteo: (sorteo: InfoSorteo) => void;
  onCelebrar: (datos: DatosCelebracion) => void;
  onIrADirecto: () => void;
}

interface Resultado {
  numero: string;
  premio: number;
  sorteo: InfoSorteo;
}

/** El bombo gira como mínimo este tiempo, para que la revelación tenga su momento */
const GIRO_MINIMO_MS = 1200;

export function ComprobarUno({ sorteo, sonido, onSorteo, onCelebrar, onIrADirecto }: Props) {
  const [valor, setValor] = useState("");
  const [foco, setFoco] = useState(false);
  const [girando, setGirando] = useState(false);
  useTransicion("uno", () => valor, v => {
    if (typeof v === "string" && /^\d{0,5}$/.test(v)) setValor(v);
  }, girando);
  const [aterrizaje, setAterrizaje] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const entradaRef = useRef<HTMLInputElement>(null);

  const comprobar = async () => {
    if (girando) return;
    const numero = normalizarNumero(valor);
    if (!numero) {
      setError("Escribe el número de tu décimo: de 1 a 5 cifras.");
      entradaRef.current?.focus();
      return;
    }

    desbloquearAudio();
    setValor(numero);
    setError(null);
    setResultado(null);
    setGirando(true);
    const inicio = performance.now();

    try {
      const respuesta = await consultarResultados([numero]);
      if (!prefiereMenosMovimiento()) {
        await esperar(Math.max(0, GIRO_MINIMO_MS - (performance.now() - inicio)));
      }
      const premio = respuesta.resultados[0]?.premio ?? 0;
      onSorteo(respuesta.sorteo);
      setResultado({ numero, premio, sorteo: respuesta.sorteo });
      setAterrizaje((n) => n + 1);

      if (respuesta.sorteo.hayDatos) {
        if (premio > 0) {
          onCelebrar({ premios: [{ numero, premio }], anio: respuesta.sorteo.anio, origen: "uno" });
        } else if (sonido && estadoNumero(respuesta.sorteo, premio) === "sin-premio") {
          sonarSinPremio();
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo comprobar el número.");
    } finally {
      setGirando(false);
    }
  };

  const estado = estadoNumero(resultado?.sorteo ?? null, resultado?.premio ?? 0);
  const estadoDecimo: EstadoDecimo = estado === "pendiente" ? "normal" : estado;

  const anio = sorteo?.anioEnCurso ?? new Date().getFullYear();

  return (
    <div className="modo">
      <p className="modo__intro">
        Escribe el número de tu décimo directamente sobre el billete y pulsa comprobar.
      </p>

      <form
        className="comprobar-uno"
        onSubmit={(e) => {
          e.preventDefault();
          void comprobar();
        }}
      >
        <Decimo anio={anio} estado={estadoDecimo}>
          <Ranuras
            valor={valor}
            girando={girando}
            aterrizaje={aterrizaje}
            indiceActivo={foco && valor.length < 5 ? valor.length : null}
          />
          <input
            ref={entradaRef}
            className="decimo__entrada"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={5}
            aria-label="Número del décimo, de 1 a 5 cifras"
            aria-describedby="error-uno"
            aria-invalid={error ? true : undefined}
            value={valor}
            readOnly={girando}
            onFocus={() => setFoco(true)}
            onBlur={() => setFoco(false)}
            onChange={(e) => {
              setValor(e.target.value.replace(/\D/g, "").slice(0, 5));
              setError(null);
              if (resultado) {
                setResultado(null);
                setAterrizaje(0);
              }
            }}
          />
        </Decimo>

        <p id="error-uno" className="error error--centrado" aria-live="polite">
          {error}
        </p>

        <button type="submit" className="boton boton--oro boton--grande" disabled={girando}>
          {girando ? (
            <>
              <LoaderCircle className="girar" aria-hidden="true" /> Girando el bombo…
            </>
          ) : (
            <>
              <Search aria-hidden="true" /> Comprobar décimo
            </>
          )}
        </button>
      </form>

      <div aria-live="polite">
        {resultado &&
          (resultado.sorteo.hayDatos ? (
            <ResultadoUno
              key={`${resultado.numero}-${aterrizaje}`}
              numero={resultado.numero}
              premio={resultado.premio}
              sorteo={resultado.sorteo}
            />
          ) : (
            <ResultadoEspera sorteo={resultado.sorteo} onIrADirecto={onIrADirecto} />
          ))}
      </div>
    </div>
  );
}

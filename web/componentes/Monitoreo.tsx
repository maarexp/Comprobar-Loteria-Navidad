"use client";

import { useTransicion } from "@/logica/actualizar";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Bell, CircleX, Info, LoaderCircle, Play, Square, Trophy } from "lucide-react";
import {
  esDelAnioEnCurso,
  formatearEuros,
  formatearHora,
  type InfoSorteo,
  type ResultadoNumero,
} from "@/logica/loteria";
import { consultarResultados } from "@/logica/cliente";
import { desbloquearAudio } from "@/logica/sonido";
import { cls, vars } from "@/logica/estilo";
import { EditorNumeros } from "./EditorNumeros";
import type { DatosCelebracion } from "./tipos";

const INTERVALOS = [
  { segundos: 15, texto: "15 s" },
  { segundos: 30, texto: "30 s" },
  { segundos: 60, texto: "1 min" },
  { segundos: 120, texto: "2 min" },
  { segundos: 300, texto: "5 min" },
];

type TipoEntrada = "info" | "premio" | "aviso" | "error";

interface Entrada {
  id: number;
  hora: string;
  tipo: TipoEntrada;
  texto: string;
}

interface Props {
  numeros: string[];
  onCambiarNumeros: (numeros: string[]) => void;
  sonido: boolean;
  onCambiarSonido: (activo: boolean) => void;
  onSorteo: (sorteo: InfoSorteo) => void;
  onCelebrar: (datos: DatosCelebracion) => void;
  onActivo: (activo: boolean) => void;
}

const RADIO_ANILLO = 26;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO_ANILLO;

function Interruptor({
  activo,
  onCambiar,
  children,
}: {
  activo: boolean;
  onCambiar: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" role="switch" aria-checked={activo} className="interruptor" onClick={onCambiar}>
      <span className="interruptor__pista" aria-hidden="true">
        <span className="interruptor__bola" />
      </span>
      <span className="interruptor__texto">{children}</span>
    </button>
  );
}

/** Seguimiento automático: comprueba la lista cada cierto tiempo y avisa de los premios nuevos */
export function Monitoreo({
  numeros,
  onCambiarNumeros,
  sonido,
  onCambiarSonido,
  onSorteo,
  onCelebrar,
  onActivo,
}: Props) {
  const [activo, setActivo] = useState(false);
  const [intervalo, setIntervalo] = useState(60);
  const [comprobando, setComprobando] = useState(false);
  const [iteracion, setIteracion] = useState(0);
  const [proxima, setProxima] = useState<number | null>(null);
  const [restante, setRestante] = useState(0);
  const [estados, setEstados] = useState<Record<string, number>>({});
  const [registro, setRegistro] = useState<Entrada[]>([]);
  const [esperando, setEsperando] = useState<string | null>(null);
  const [notificar, setNotificar] = useState(false);
  const [anuncio, setAnuncio] = useState("");

  const numerosRef = useRef(numeros);
  const notificarRef = useRef(notificar);
  const encontrados = useRef(new Set<string>());
  const iteracionRef = useRef(0);
  const siguienteId = useRef(0);

  useTransicion("monitor", () => ({
    activo, intervalo, notificar, avisados: Array.from(encontrados.current),
  }), v => {
    if (!v || typeof v !== "object") return;
    const dato = v as Record<string, unknown>;
    const segundos = dato.intervalo;
    if (typeof segundos === "number" && INTERVALOS.some(i => i.segundos === segundos)) setIntervalo(segundos);
    if (Array.isArray(dato.avisados)) {
      encontrados.current = new Set(dato.avisados.filter(n => typeof n === "string" && /^\d{5}$/.test(n)));
    }
    setNotificar(dato.notificar === true && "Notification" in window && Notification.permission === "granted");
    if (dato.activo === true) {
      setActivo(true);
      onActivo(true);
    }
  }, comprobando);

  useEffect(() => {
    numerosRef.current = numeros;
  }, [numeros]);
  useEffect(() => {
    notificarRef.current = notificar;
  }, [notificar]);

  const anotar = useCallback((tipo: TipoEntrada, texto: string) => {
    siguienteId.current += 1;
    const entrada = { id: siguienteId.current, hora: formatearHora(new Date()), tipo, texto };
    setRegistro((r) => [entrada, ...r].slice(0, 80));
  }, []);

  const avisarSistema = useCallback((nuevos: ResultadoNumero[]) => {
    const resumen = nuevos.map((p) => `${p.numero}: ${formatearEuros(p.premio)}`).join(" · ");
    const tituloOriginal = document.title;
    document.title = `¡Premio! ${nuevos[0].numero} · Lotería de Navidad`;
    const restaurar = () => {
      document.title = tituloOriginal;
      window.removeEventListener("focus", restaurar);
    };
    if (document.hasFocus()) window.setTimeout(restaurar, 10_000);
    else window.addEventListener("focus", restaurar);

    if (notificarRef.current && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification("¡Premio en la Lotería de Navidad!", {
          body: `${resumen} por décimo`,
          icon: "/icon.svg",
        });
      } catch {
        // algunos navegadores móviles solo permiten notificaciones desde un service worker
      }
    }
  }, []);

  const comprobarAhora = useCallback(async () => {
    iteracionRef.current += 1;
    const n = iteracionRef.current;
    setIteracion(n);

    const lista = numerosRef.current;
    if (!lista.length) {
      anotar("aviso", `Comprobación #${n}: la lista está vacía. Añade algún número.`);
      return;
    }

    setComprobando(true);
    try {
      const { sorteo, resultados } = await consultarResultados(lista);
      onSorteo(sorteo);

      if (!esDelAnioEnCurso(sorteo)) {
        const mensaje = sorteo.estado === 0
          ? `El sorteo de ${sorteo.anioEnCurso} aún no ha comenzado.`
          : `Todavía no hay resultados verificados de ${sorteo.anioEnCurso}.`;
        setEsperando(`${mensaje} Seguimos atentos.`);
        anotar("info", `Comprobación #${n}: ${mensaje}`);
        return;
      }

      setEsperando(null);
      setEstados((previos) => {
        const siguientes = { ...previos };
        for (const r of resultados) siguientes[r.numero] = r.premio;
        return siguientes;
      });

      const nuevos = resultados.filter((r) => r.premio > 0 && !encontrados.current.has(r.numero));
      if (nuevos.length) {
        for (const p of nuevos) {
          encontrados.current.add(p.numero);
          anotar("premio", `¡PREMIO! ${p.numero}: ${formatearEuros(p.premio)} por décimo`);
        }
        setAnuncio(
          `Premio encontrado: ${nuevos.map((p) => `${p.numero}, ${formatearEuros(p.premio)}`).join("; ")}`,
        );
        onCelebrar({ premios: nuevos, anio: sorteo.anio, origen: "directo" });
        avisarSistema(nuevos);
      } else {
        const premiados = resultados.filter((r) => r.premio > 0).length;
        anotar(
          "info",
          `Comprobación #${n}: ${premiados} premiado${premiados === 1 ? "" : "s"}, ${resultados.length - premiados} todavía no figuran.`,
        );
      }
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : "error desconocido";
      anotar("error", `Comprobación #${n}: ${mensaje} Reintentamos en el siguiente ciclo.`);
    } finally {
      setComprobando(false);
    }
  }, [anotar, avisarSistema, onCelebrar, onSorteo]);

  // Bucle de comprobación
  useEffect(() => {
    if (!activo) return;
    let cancelado = false;
    let temporizador: number | undefined;

    const ciclo = async () => {
      setProxima(null);
      await comprobarAhora();
      if (cancelado) return;
      setProxima(Date.now() + intervalo * 1000);
      temporizador = window.setTimeout(ciclo, intervalo * 1000);
    };
    void ciclo();

    return () => {
      cancelado = true;
      window.clearTimeout(temporizador);
    };
  }, [activo, intervalo, comprobarAhora]);

  // Segundos hasta la próxima comprobación
  useEffect(() => {
    if (!proxima) return;
    const actualizar = () => setRestante(Math.max(0, Math.ceil((proxima - Date.now()) / 1000)));
    actualizar();
    const id = window.setInterval(actualizar, 250);
    return () => window.clearInterval(id);
  }, [proxima]);

  const iniciar = () => {
    desbloquearAudio();
    encontrados.current = new Set();
    iteracionRef.current = 0;
    setIteracion(0);
    setEstados({});
    setRegistro([]);
    setEsperando(null);
    const texto = INTERVALOS.find((i) => i.segundos === intervalo)?.texto ?? `${intervalo} s`;
    anotar("info", `Seguimiento iniciado: ${numeros.length} número${numeros.length === 1 ? "" : "s"} cada ${texto}.`);
    setActivo(true);
    onActivo(true);
  };

  const detener = () => {
    setActivo(false);
    setProxima(null);
    onActivo(false);
    const total = encontrados.current.size;
    anotar(
      "aviso",
      total
        ? `Seguimiento detenido. Premios encontrados: ${[...encontrados.current].join(", ")}.`
        : "Seguimiento detenido. No se encontraron premios.",
    );
  };

  const cambiarNotificar = async () => {
    if (notificar) {
      setNotificar(false);
      return;
    }
    if (!("Notification" in window)) {
      anotar("aviso", "Este navegador no permite notificaciones del sistema.");
      return;
    }
    let permiso = Notification.permission;
    if (permiso === "default") permiso = await Notification.requestPermission();
    if (permiso === "granted") setNotificar(true);
    else anotar("aviso", "No se concedió permiso para mostrar notificaciones.");
  };

  const encontradosTotal = Object.values(estados).filter((p) => p > 0).length;

  return (
    <div className="modo directo">
      <p className="modo__intro">
        Deja esta página abierta durante el sorteo: comprobaremos tus números cada cierto tiempo y
        sonarán las campanas en cuanto salga un premio.
      </p>

      <EditorNumeros
        id="numeros-directo"
        numeros={numeros}
        onCambiar={onCambiarNumeros}
        etiqueta="Números a seguir"
      />

      <div className="directo__ajustes">
        <fieldset className="grupo" disabled={activo}>
          <legend className="etiqueta">Comprobar cada</legend>
          <div className="intervalos">
            {INTERVALOS.map((opcion) => (
              <label key={opcion.segundos} className="intervalo">
                <input
                  type="radio"
                  name="intervalo"
                  value={opcion.segundos}
                  checked={intervalo === opcion.segundos}
                  onChange={() => setIntervalo(opcion.segundos)}
                />
                <span>{opcion.texto}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grupo">
          <span className="etiqueta">Avisos</span>
          <div className="interruptores">
            <Interruptor activo={sonido} onCambiar={() => onCambiarSonido(!sonido)}>
              Campanas al encontrar premio
            </Interruptor>
            <Interruptor activo={notificar} onCambiar={() => void cambiarNotificar()}>
              Notificación del sistema
            </Interruptor>
          </div>
        </div>
      </div>

      <div className="directo__control">
        {activo ? (
          <button type="button" className="boton boton--rojo boton--grande" onClick={detener}>
            <Square aria-hidden="true" /> Detener seguimiento
          </button>
        ) : (
          <button
            type="button"
            className="boton boton--oro boton--grande"
            onClick={iniciar}
            disabled={!numeros.length}
          >
            <Play aria-hidden="true" /> Empezar a seguir
          </button>
        )}

        {activo && (
          <div className="pulso" aria-live="off">
            <div className="anillo">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <circle className="anillo__pista" cx="32" cy="32" r={RADIO_ANILLO} />
                {proxima && !comprobando && (
                  <circle
                    key={iteracion}
                    className="anillo__progreso"
                    cx="32"
                    cy="32"
                    r={RADIO_ANILLO}
                    style={vars({
                      "--circunferencia": CIRCUNFERENCIA.toFixed(2),
                      "--duracion": `${intervalo}s`,
                    })}
                  />
                )}
              </svg>
              <span className="anillo__texto">
                {comprobando || !proxima ? (
                  <LoaderCircle className="girar" aria-hidden="true" />
                ) : (
                  restante
                )}
              </span>
            </div>
            <div className="pulso__texto">
              <span className="pulso__vivo">
                <span className="punto-vivo" aria-hidden="true" /> Siguiendo en directo
              </span>
              <span>
                {comprobando || !proxima
                  ? `Comprobación #${iteracion} en curso…`
                  : `Próxima comprobación en ${restante} s · ${encontradosTotal} premio${encontradosTotal === 1 ? "" : "s"}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {esperando && activo && (
        <div className="aviso">
          <Info aria-hidden="true" />
          <p>{esperando}</p>
        </div>
      )}

      {numeros.length > 0 && (activo || Object.keys(estados).length > 0) && (
        <ul className="tablero" aria-label="Estado de tus números">
          {numeros.map((numero) => {
            const premio = estados[numero];
            return (
              <li key={numero} className={cls("casilla", premio > 0 && "casilla--premiada")}>
                <span className="casilla__numero">{numero}</span>
                <span className="casilla__estado">
                  {premio === undefined ? (
                    "Pendiente"
                  ) : premio > 0 ? (
                    <>
                      <Trophy aria-hidden="true" /> {formatearEuros(premio)}
                    </>
                  ) : (
                    "Aún no figura"
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {registro.length > 0 && (
        <section className="registro-bloque" aria-label="Registro de comprobaciones">
          <h3 className="etiqueta">Registro</h3>
          <ol className="registro">
            {registro.map((e) => (
              <li key={e.id} className={`registro__linea registro__linea--${e.tipo}`}>
                <span className="registro__hora">{e.hora}</span>
                {e.tipo === "premio" ? (
                  <Trophy aria-hidden="true" />
                ) : e.tipo === "error" ? (
                  <CircleX aria-hidden="true" />
                ) : e.tipo === "aviso" ? (
                  <Bell aria-hidden="true" />
                ) : (
                  <Info aria-hidden="true" />
                )}
                <span>{e.texto}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <p className="solo-lector" aria-live="assertive">
        {anuncio}
      </p>
    </div>
  );
}

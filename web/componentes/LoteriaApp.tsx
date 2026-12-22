"use client";

import { useTransicion, recuperarSesion, vigilarVersion } from "@/logica/actualizar";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { esNivelAlto, nivelMaximo, type InfoSorteo } from "@/logica/loteria";
import { consultarResultados, prefiereMenosMovimiento } from "@/logica/cliente";
import { desbloquearAudio, sonarAviso, sonarPremio } from "@/logica/sonido";
import { lanzarConfeti } from "@/logica/celebrar";
import { esBooleano, esListaDeNumeros, usePersistente } from "@/logica/usePersistente";
import { vars } from "@/logica/estilo";
import { Premios } from "./Premios";
import type { RespuestaResultados } from "@/logica/loteria";
import Nieve from "./decoracion/Nieve";
import Guirnalda from "./decoracion/Guirnalda";
import Paisaje from "./decoracion/Paisaje";
import { Cabecera } from "./Cabecera";
import { Pestanas } from "./Pestanas";
import { ComprobarUno } from "./ComprobarUno";
import { ComprobarVarios } from "./ComprobarVarios";
import { Monitoreo } from "./Monitoreo";
import { CelebracionPremio } from "./CelebracionPremio";
import type { Celebracion, DatosCelebracion, Pestana } from "./tipos";

export default function LoteriaApp() {
  const [pestana, setPestana] = useState<Pestana>("uno");
  const [sonido, setSonido] = usePersistente("loteria:sonido", true, esBooleano);
  const [misNumeros, setMisNumeros] = usePersistente<string[]>("loteria:numeros", [], esListaDeNumeros);
  const [sorteo, setSorteo] = useState<InfoSorteo | null>(null);
  const [celebracion, setCelebracion] = useState<Celebracion | null>(null);
  const [monitoreando, setMonitoreando] = useState(false);

  const sonidoRef = useRef(sonido);
  useEffect(() => {
    sonidoRef.current = sonido;
  }, [sonido]);

  const [lista, setLista] = useState<RespuestaResultados | null>(null);
  const [fallo, setFallo] = useState(false);
  useTransicion("pestana", () => pestana, valor => {
    if (valor === "uno" || valor === "varios" || valor === "directo" || valor === "premios") setPestana(valor);
  }, !!celebracion);
  useTransicion("lista", () => misNumeros, valor => {
    if (esListaDeNumeros(valor)) setMisNumeros(valor);
  });
  useEffect(() => {
    const iniciar = window.setTimeout(() => {
      if (location.hash === "#premios") setPestana("premios");
      recuperarSesion();
    }, 0);
    const parar = vigilarVersion();
    return () => { window.clearTimeout(iniciar); parar?.(); };
  }, []);

  // Estado del sorteo al cargar y cada minuto
  useEffect(() => {
    let vigente = true;
    const cargar = () =>
      consultarResultados()
        .then((r) => {
          if (!vigente) return;
          setSorteo(r.sorteo);
          setLista(r);
          setFallo(false);
        })
        .catch(() => { if (vigente) setFallo(true); });
    void cargar();
    const id = window.setInterval(cargar, 60_000);
    return () => {
      vigente = false;
      window.clearInterval(id);
    };
  }, []);

  // El audio solo puede arrancar tras un gesto del usuario
  useEffect(() => {
    const desbloquear = () => desbloquearAudio();
    window.addEventListener("pointerdown", desbloquear, { once: true });
    window.addEventListener("keydown", desbloquear, { once: true });
    return () => {
      window.removeEventListener("pointerdown", desbloquear);
      window.removeEventListener("keydown", desbloquear);
    };
  }, []);

  const celebrar = useCallback((datos: DatosCelebracion) => {
    const nivel = nivelMaximo(datos.premios.map((p) => p.premio));
    if (sonidoRef.current) sonarPremio(nivel);
    lanzarConfeti(nivel);
    if (esNivelAlto(nivel) || datos.origen === "directo") setCelebracion({ ...datos, nivel });
  }, []);

  const irADirecto = useCallback(() => {
    setPestana("directo");
    document
      .getElementById("comprobador")
      ?.scrollIntoView({ behavior: prefiereMenosMovimiento() ? "auto" : "smooth", block: "start" });
  }, []);

  const cambiarSonido = useCallback(
    (activo: boolean) => {
      desbloquearAudio();
      setSonido(activo);
      if (activo) sonarAviso();
    },
    [setSonido],
  );

  const cerrarCelebracion = useCallback(() => setCelebracion(null), []);

  return (
    <>
      <Nieve />
      <Guirnalda />

      <button
        type="button"
        className="boton-sonido"
        aria-pressed={sonido}
        aria-label="Sonido"
        title={sonido ? "Silenciar sonidos" : "Activar sonidos"}
        onClick={() => cambiarSonido(!sonido)}
      >
        {sonido ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
      </button>

      <main className="pagina" inert={celebracion !== null}>
        <Cabecera sorteo={sorteo} onIrADirecto={irADirecto} />

        <section
          id="comprobador"
          className="panel entrada"
          style={vars({ "--retardo": "320ms" })}
          aria-label="Comprobador de décimos"
        >
          <Pestanas activa={pestana} onCambiar={setPestana} monitoreando={monitoreando} />

          <div className="panel__cuerpo">
            <div role="tabpanel" id="panel-uno" aria-labelledby="pestana-uno" hidden={pestana !== "uno"}>
              <ComprobarUno
                sorteo={sorteo}
                sonido={sonido}
                onSorteo={setSorteo}
                onCelebrar={celebrar}
                onIrADirecto={irADirecto}
              />
            </div>
            <div
              role="tabpanel"
              id="panel-varios"
              aria-labelledby="pestana-varios"
              hidden={pestana !== "varios"}
            >
              <ComprobarVarios
                numeros={misNumeros}
                onCambiarNumeros={setMisNumeros}
                sonido={sonido}
                onSorteo={setSorteo}
                onCelebrar={celebrar}
                onIrADirecto={irADirecto}
              />
            </div>
            <div role="tabpanel" id="panel-premios" aria-labelledby="pestana-premios" hidden={pestana !== "premios"}>
              <Premios lista={lista} fallo={fallo} />
            </div>
            {/* Siempre montado: el seguimiento continúa aunque cambies de pestaña */}
            <div
              role="tabpanel"
              id="panel-directo"
              aria-labelledby="pestana-directo"
              hidden={pestana !== "directo"}
            >
              <Monitoreo
                numeros={misNumeros}
                onCambiarNumeros={setMisNumeros}
                sonido={sonido}
                onCambiarSonido={cambiarSonido}
                onSorteo={setSorteo}
                onCelebrar={celebrar}
                onActivo={setMonitoreando}
              />
            </div>
          </div>
        </section>
      </main>

      <Paisaje />
      <footer className="pie">
        <p>
          Resultados de la API pública de{" "}
          <a href="https://pabloclementeperez.wordpress.com/" target="_blank" rel="noreferrer">
            Pablo Clemente Pérez
          </a>
          . Importes brutos y por décimo.
        </p>
        <p>
          Proyecto informativo sin relación con Loterías y Apuestas del Estado. La única lista oficial
          es la de{" "}
          <a href="https://www.loteriasyapuestas.es/" target="_blank" rel="noreferrer">
            loteriasyapuestas.es
          </a>
          .
        </p>
      </footer>

      <CelebracionPremio datos={celebracion} onCerrar={cerrarCelebracion} />
    </>
  );
}

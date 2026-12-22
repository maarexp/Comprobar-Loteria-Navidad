import { useEffect } from "react";

const clave = "loteria:reanudar";
const marca = "loteria:recarga";
const version = process.env.NEXT_PUBLIC_VERSION_WEB;
type Datos = Record<string, unknown>;

// Solo esta pestaña, y únicamente durante la transición entre despliegues.
export function useTransicion(id: string, guardar: () => unknown, restaurar: (valor: unknown) => void, ocupado = false) {
  useEffect(() => {
    const copiar = (e: Event) => {
      if (ocupado) return e.preventDefault();
      (e as CustomEvent<Datos>).detail[id] = guardar();
    };
    const recuperar = (e: Event) => {
      const datos = (e as CustomEvent<Datos>).detail;
      if (Object.prototype.hasOwnProperty.call(datos, id)) restaurar(datos[id]);
    };
    window.addEventListener("loteria:guardar", copiar);
    window.addEventListener("loteria:restaurar", recuperar);
    return () => {
      window.removeEventListener("loteria:guardar", copiar);
      window.removeEventListener("loteria:restaurar", recuperar);
    };
  }, [id, guardar, restaurar, ocupado]);
}

export function recuperarSesion() {
  try {
    const raw = sessionStorage.getItem(clave);
    if (!raw) return;
    sessionStorage.removeItem(clave);
    const copia = JSON.parse(raw);
    if (Date.now() - copia.fecha < 180000 && copia.datos && typeof copia.datos === "object") {
      window.dispatchEvent(new CustomEvent("loteria:restaurar", { detail: copia.datos }));
    }
  } catch { /* Navegación con almacenamiento restringido. */ }
}

export function vigilarVersion() {
  if (!version) return;
  let cancelado = false;
  let consultando = false;
  let ultimaAccion = Date.now();
  const actividad = () => { ultimaAccion = Date.now(); };
  const consultar = async () => {
    if (cancelado || consultando || document.hidden || !navigator.onLine) return;
    consultando = true;
    try {
      const respuesta = await fetch("/api/version", { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!respuesta.ok || respuesta.redirected) return;
      const nueva = (await respuesta.json()).version;
      if (cancelado || typeof nueva !== "string" || !nueva || nueva === version) return;
      if (document.hidden || Date.now() - ultimaAccion < 4000 || document.activeElement?.matches("input,textarea,select,[contenteditable=true]")) return;
      const previa = JSON.parse(sessionStorage.getItem(marca) ?? "null");
      if (previa?.desde === version && previa?.hacia === nueva && Date.now() - previa.fecha < 300000) return;
      const datos: Datos = {};
      if (!window.dispatchEvent(new CustomEvent("loteria:guardar", { detail: datos, cancelable: true }))) return;
      if (!datos.pestana) return;
      const fecha = Date.now();
      sessionStorage.setItem(clave, JSON.stringify({ datos, fecha }));
      sessionStorage.setItem(marca, JSON.stringify({ desde: version, hacia: nueva, fecha }));
      location.reload();
    } catch { /* La versión actual sigue funcionando si falla la red o el almacenamiento. */ }
    finally { consultando = false; }
  };
  const id = window.setInterval(consultar, 60000);
  document.addEventListener("visibilitychange", consultar);
  window.addEventListener("pointerdown", actividad);
  window.addEventListener("keydown", actividad);
  return () => {
    cancelado = true;
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", consultar);
    window.removeEventListener("pointerdown", actividad);
    window.removeEventListener("keydown", actividad);
  };
}

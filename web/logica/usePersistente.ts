"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

/**
 * Estado guardado en localStorage. Arranca con `inicial` (igual en servidor y
 * navegador, sin desajustes de hidratación) y carga lo guardado tras montar.
 */
export function usePersistente<T>(
  clave: string,
  inicial: T,
  validar: (valor: unknown) => valor is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [valor, setValor] = useState<T>(inicial);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(clave);
      if (guardado !== null) {
        const leido: unknown = JSON.parse(guardado);
        if (validar(leido)) setValor(leido);
      }
    } catch {
      // almacenamiento no disponible o dato corrupto: se usa el valor inicial
    }
    setCargado(true);
    // validar es estable por diseño (función de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  useEffect(() => {
    if (!cargado) return;
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // sin almacenamiento: el estado sigue funcionando en memoria
    }
  }, [clave, valor, cargado]);

  return [valor, setValor];
}

export const esBooleano = (v: unknown): v is boolean => typeof v === "boolean";

export const esListaDeNumeros = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string" && /^\d{5}$/.test(x));

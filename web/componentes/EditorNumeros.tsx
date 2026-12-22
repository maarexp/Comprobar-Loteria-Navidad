"use client";

import { useTransicion } from "@/logica/actualizar";

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { MAX_NUMEROS, normalizarNumero, separarEntrada } from "@/logica/loteria";
import { cls } from "@/logica/estilo";

interface Props {
  id: string;
  numeros: string[];
  onCambiar: (numeros: string[]) => void;
  /** Intro con el campo vacío */
  onEnviar?: () => void;
  etiqueta?: string;
}

/** Lista de décimos como fichas: se añaden con Intro, coma, espacio o pegando varios */
export function EditorNumeros({ id, numeros, onCambiar, onEnviar, etiqueta = "Tus décimos" }: Props) {
  const [texto, setTexto] = useState("");
  useTransicion("entrada:" + id, () => texto, v => {
    if (typeof v === "string") setTexto(v);
  });
  const [error, setError] = useState<string | null>(null);
  const [repetido, setRepetido] = useState<string | null>(null);
  const entradaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!repetido) return;
    const id = window.setTimeout(() => setRepetido(null), 500);
    return () => window.clearTimeout(id);
  }, [repetido]);

  /** Añade lo escrito; devuelve false si había algo inválido */
  const anadir = (entrada: string): boolean => {
    const trozos = separarEntrada(entrada);
    if (!trozos.length) return true;

    const lista = [...numeros];
    const invalidos: string[] = [];
    let ultimoRepetido: string | null = null;

    for (const trozo of trozos) {
      const numero = normalizarNumero(trozo);
      if (!numero) invalidos.push(trozo);
      else if (lista.includes(numero)) ultimoRepetido = numero;
      else lista.push(numero);
    }

    if (lista.length > MAX_NUMEROS) {
      onCambiar(lista.slice(0, MAX_NUMEROS));
      setError(`Como máximo ${MAX_NUMEROS} números.`);
      setTexto("");
      return false;
    }

    if (lista.length !== numeros.length) onCambiar(lista);
    if (ultimoRepetido) setRepetido(ultimoRepetido);

    if (invalidos.length) {
      setError(`«${invalidos[0].slice(0, 12)}» no es válido: usa de 1 a 5 cifras.`);
      setTexto(invalidos.join(" "));
      return false;
    }
    setError(null);
    setTexto("");
    return true;
  };

  const alPulsar = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (texto.trim()) anadir(texto);
      else onEnviar?.();
    } else if ((e.key === "," || e.key === " " || e.key === ";") && texto.trim()) {
      e.preventDefault();
      anadir(texto);
    } else if (e.key === "Backspace" && !texto && numeros.length) {
      onCambiar(numeros.slice(0, -1));
    }
  };

  const alPegar = (e: ClipboardEvent<HTMLInputElement>) => {
    const pegado = e.clipboardData.getData("text");
    if (separarEntrada(pegado).length > 1) {
      e.preventDefault();
      anadir(`${texto} ${pegado}`);
    }
  };

  const quitar = (numero: string) => {
    onCambiar(numeros.filter((n) => n !== numero));
    entradaRef.current?.focus();
  };

  return (
    <div className="editor">
      <div className="editor__cabecera">
        <label htmlFor={id} className="etiqueta">
          {etiqueta}
          {numeros.length > 0 && <span className="editor__cuenta">{numeros.length}</span>}
        </label>
        {numeros.length > 0 && (
          <button type="button" className="enlace" onClick={() => onCambiar([])}>
            Vaciar lista
          </button>
        )}
      </div>

      <div
        className={cls("editor__caja", error && "editor__caja--error")}
        onClick={(e) => {
          if (e.target === e.currentTarget) entradaRef.current?.focus();
        }}
      >
        {numeros.length > 0 && (
          <ul className="editor__fichas" aria-label="Números añadidos">
            {numeros.map((numero) => (
              <li key={numero} className={cls("ficha", repetido === numero && "ficha--repetida")}>
                <span className="ficha__numero">{numero}</span>
                <button
                  type="button"
                  className="ficha__quitar"
                  aria-label={`Quitar ${numero}`}
                  onClick={() => quitar(numero)}
                >
                  <X aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={entradaRef}
          id={id}
          className="editor__entrada"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          placeholder={numeros.length ? "Añadir otro…" : "Ej.: 12345, 00048"}
          value={texto}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-ayuda ${id}-error`}
          onChange={(e) => {
            const valor = e.target.value;
            if (/[\s,;]/.test(valor)) anadir(valor);
            else {
              setTexto(valor);
              if (error) setError(null);
            }
          }}
          onKeyDown={alPulsar}
          onPaste={alPegar}
          onBlur={() => texto.trim() && anadir(texto)}
        />
        <button
          type="button"
          className="editor__anadir"
          aria-label="Añadir número"
          disabled={!texto.trim()}
          onClick={() => {
            anadir(texto);
            entradaRef.current?.focus();
          }}
        >
          <Plus aria-hidden="true" />
        </button>
      </div>

      <p id={`${id}-ayuda`} className="ayuda">
        Escribe un número y pulsa Intro o coma. Puedes pegar varios a la vez.
      </p>
      <p id={`${id}-error`} className="error" aria-live="polite">
        {error}
      </p>
    </div>
  );
}

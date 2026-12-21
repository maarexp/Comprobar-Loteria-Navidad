import assert from "node:assert/strict";
import { test } from "node:test";
import { estadoNumero, evaluarResultados, leerAnioFuente, textoEstado } from "../logica/loteria.ts";

const antes = new Date("2026-12-22T07:59:59Z");
const inicio = new Date("2026-12-22T08:00:00Z");
const despues = new Date("2026-12-22T14:00:00Z");

test("rechaza el histórico, incluso con un estado en directo", () => {
  for (const estado of [1, 4]) {
    const sorteo = evaluarResultados(estado, leerAnioFuente("2025"), despues);
    assert.equal(sorteo.hayDatos, false);
    assert.match(textoEstado(sorteo), /Pendiente/);
  }
});

test("un resultado sin año explícito queda pendiente incluso después del inicio", () => {
  for (const valor of [undefined, null, "", "2026-12-22", "2026 ", true, 2026.1]) {
    const sorteo = evaluarResultados(4, leerAnioFuente(valor), despues);
    assert.equal(sorteo.anio, null);
    assert.equal(sorteo.hayDatos, false);
  }
});

test("no presenta resultados actuales antes de las 09:00 de Madrid", () => {
  const sorteo = evaluarResultados(1, 2026, antes);
  assert.equal(sorteo.estado, 0);
  assert.equal(sorteo.hayDatos, false);
});

test("admite el año explícito correcto, en directo y con lista final", () => {
  assert.equal(evaluarResultados(1, leerAnioFuente("2026"), inicio).hayDatos, true);
  assert.equal(evaluarResultados(4, leerAnioFuente(2026), despues).hayDatos, true);
  assert.equal(evaluarResultados(0, 2026, despues).hayDatos, false);
  assert.equal(evaluarResultados(4, 2027, despues).hayDatos, false);
});

test("una ausencia parcial puede convertirse en premio en la próxima comprobación", () => {
  const leer = (estado, anio) => ({ ...evaluarResultados(estado, anio, despues), actualizado: null, consultado: despues.toISOString() });
  const directo = leer(1, 2026);
  assert.equal(estadoNumero(directo, 0), "pendiente");
  assert.equal(estadoNumero(directo, 20), "premiado");
  assert.equal(estadoNumero(leer(2, 2026), 0), "sin-premio");
  assert.equal(estadoNumero(leer(1, 2025), 0), "pendiente");
  assert.equal(estadoNumero(leer(0, 2026), 0), "pendiente");
});

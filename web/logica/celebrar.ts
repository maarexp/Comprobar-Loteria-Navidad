import confetti, { type Options } from "canvas-confetti";
import type { NivelPremio } from "./loteria";
import { prefiereMenosMovimiento } from "./cliente";

const COLORES = ["#f5c451", "#ffe08a", "#fff6dc", "#d7263d", "#1f8a5b", "#ffffff"];

const BASE: Options = {
  colors: COLORES,
  disableForReducedMotion: true,
  zIndex: 80,
};

const azar = (min: number, max: number) => Math.random() * (max - min) + min;

/** Dos cañones laterales durante `duracion` ms */
function canones(duracion: number, intensidad: number) {
  const fin = Date.now() + duracion;
  const disparar = () => {
    confetti({ ...BASE, particleCount: intensidad, angle: 60, spread: 58, origin: { x: 0, y: 0.7 } });
    confetti({ ...BASE, particleCount: intensidad, angle: 120, spread: 58, origin: { x: 1, y: 0.7 } });
    if (Date.now() < fin) requestAnimationFrame(disparar);
  };
  disparar();
}

/** Fuegos artificiales dorados en estrellas */
function fuegos(duracion: number) {
  const fin = Date.now() + duracion;
  const intervalo = window.setInterval(() => {
    const restante = (fin - Date.now()) / duracion;
    if (restante <= 0) {
      window.clearInterval(intervalo);
      return;
    }
    confetti({
      ...BASE,
      particleCount: Math.round(50 * restante) + 25,
      startVelocity: 32,
      spread: 360,
      ticks: 80,
      gravity: 0.9,
      shapes: ["star", "circle"],
      scalar: 1.1,
      origin: { x: azar(0.12, 0.88), y: azar(0.12, 0.45) },
    });
  }, 280);
}

export function lanzarConfeti(nivel: NivelPremio): void {
  if (typeof window === "undefined" || prefiereMenosMovimiento()) return;

  switch (nivel) {
    case "reintegro":
      confetti({ ...BASE, particleCount: 60, spread: 75, startVelocity: 34, origin: { y: 0.62 } });
      break;
    case "menor":
      confetti({ ...BASE, particleCount: 90, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
      confetti({ ...BASE, particleCount: 90, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
      break;
    case "grande":
      canones(1600, 5);
      confetti({ ...BASE, particleCount: 140, spread: 120, startVelocity: 45, shapes: ["star"], origin: { y: 0.55 } });
      break;
    case "gordo":
      canones(2600, 7);
      fuegos(4500);
      break;
    default:
      break;
  }
}

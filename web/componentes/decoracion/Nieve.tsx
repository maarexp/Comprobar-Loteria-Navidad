"use client";

import { useEffect, useRef } from "react";

interface Copo {
  x: number;
  y: number;
  radio: number;
  velocidad: number;
  fase: number;
  amplitud: number;
  alfa: number;
}

/** Nevada en canvas con profundidad (copos grandes = cercanos = más rápidos) */
export default function Nieve() {
  const lienzoRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const lienzo = lienzoRef.current;
    const ctx = lienzo?.getContext("2d");
    if (!lienzo || !ctx) return;

    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ancho = 0;
    let alto = 0;
    let copos: Copo[] = [];
    let animacion = 0;
    let ultimo = performance.now();

    const crearCopo = (enCualquierAltura: boolean): Copo => {
      const profundidad = Math.random() ** 1.6;
      return {
        x: Math.random() * ancho,
        y: enCualquierAltura ? Math.random() * alto : -8,
        radio: 0.7 + profundidad * 2.6,
        velocidad: 16 + profundidad * 58,
        fase: Math.random() * Math.PI * 2,
        amplitud: 6 + profundidad * 20,
        alfa: 0.3 + profundidad * 0.6,
      };
    };

    const dimensionar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth;
      alto = window.innerHeight;
      lienzo.width = Math.round(ancho * dpr);
      lienzo.height = Math.round(alto * dpr);
      lienzo.style.width = `${ancho}px`;
      lienzo.style.height = `${alto}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const objetivo = Math.min(170, Math.round((ancho * alto) / 9000));
      while (copos.length < objetivo) copos.push(crearCopo(true));
      copos = copos.slice(0, objetivo);
    };

    const pintarCopo = (c: Copo, x: number) => {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${c.alfa})`;
      ctx.arc(x, c.y, c.radio, 0, Math.PI * 2);
      ctx.fill();
      if (c.radio > 2.4) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(220, 235, 255, ${c.alfa * 0.18})`;
        ctx.arc(x, c.y, c.radio * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const fotograma = (t: number) => {
      const dt = Math.min(0.05, (t - ultimo) / 1000);
      ultimo = t;
      const viento = Math.sin(t / 5200) * 14 + 6;
      ctx.clearRect(0, 0, ancho, alto);

      for (const c of copos) {
        c.y += c.velocidad * dt;
        c.fase += dt * 0.9;
        c.x += viento * dt * (c.radio / 2.5);
        if (c.x > ancho + 20) c.x -= ancho + 40;
        if (c.x < -20) c.x += ancho + 40;
        if (c.y > alto + 10) Object.assign(c, crearCopo(false));
        pintarCopo(c, c.x + Math.sin(c.fase) * c.amplitud);
      }
      animacion = requestAnimationFrame(fotograma);
    };

    const pintarEstatico = () => {
      ctx.clearRect(0, 0, ancho, alto);
      for (const c of copos.slice(0, 60)) pintarCopo(c, c.x);
    };

    const arrancar = () => {
      cancelAnimationFrame(animacion);
      if (movimientoReducido.matches) {
        pintarEstatico();
      } else {
        ultimo = performance.now();
        animacion = requestAnimationFrame(fotograma);
      }
    };

    const alRedimensionar = () => {
      dimensionar();
      if (movimientoReducido.matches) pintarEstatico();
    };

    const alCambiarVisibilidad = () => {
      if (document.hidden) cancelAnimationFrame(animacion);
      else arrancar();
    };

    dimensionar();
    arrancar();
    window.addEventListener("resize", alRedimensionar);
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    movimientoReducido.addEventListener("change", arrancar);

    return () => {
      cancelAnimationFrame(animacion);
      window.removeEventListener("resize", alRedimensionar);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      movimientoReducido.removeEventListener("change", arrancar);
    };
  }, []);

  return <canvas ref={lienzoRef} className="nieve" aria-hidden="true" />;
}

/**
 * Sonidos sintetizados con Web Audio: campanas y cascabeles, sin archivos de audio.
 * Los navegadores exigen un gesto del usuario antes de sonar: llama a
 * `desbloquearAudio()` en el primer clic o tecla.
 */
import type { NivelPremio } from "./loteria";

let contexto: AudioContext | null = null;
let salida: GainNode | null = null;

function obtenerContexto(): { ctx: AudioContext; destino: GainNode } | null {
  if (typeof window === "undefined") return null;
  const Constructor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Constructor) return null;

  if (!contexto) {
    contexto = new Constructor();
    salida = contexto.createGain();
    salida.gain.value = 0.55;
    const compresor = contexto.createDynamicsCompressor();
    salida.connect(compresor).connect(contexto.destination);
  }
  if (contexto.state === "suspended") void contexto.resume();
  return salida ? { ctx: contexto, destino: salida } : null;
}

export function desbloquearAudio(): void {
  obtenerContexto();
}

/** Campana: fundamental + parciales inarmónicos con caída exponencial */
function campana(
  ctx: AudioContext,
  destino: AudioNode,
  frecuencia: number,
  inicio: number,
  duracion: number,
  volumen: number,
): void {
  const envolvente = ctx.createGain();
  envolvente.gain.setValueAtTime(0.0001, inicio);
  envolvente.gain.exponentialRampToValueAtTime(volumen, inicio + 0.008);
  envolvente.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
  envolvente.connect(destino);

  const parciales: Array<[number, number]> = [
    [1, 1],
    [2, 0.3],
    [3.01, 0.12],
    [4.2, 0.05],
  ];
  for (const [multiplo, amplitud] of parciales) {
    const oscilador = ctx.createOscillator();
    oscilador.type = "sine";
    oscilador.frequency.value = frecuencia * multiplo;
    const ganancia = ctx.createGain();
    ganancia.gain.value = amplitud;
    oscilador.connect(ganancia).connect(envolvente);
    oscilador.start(inicio);
    oscilador.stop(inicio + duracion + 0.05);
  }
}

/** Cascabel: ráfaga corta de ruido filtrado en agudos */
function cascabel(ctx: AudioContext, destino: AudioNode, inicio: number, volumen: number): void {
  const duracion = 0.09;
  const muestras = Math.floor(ctx.sampleRate * duracion);
  const buffer = ctx.createBuffer(1, muestras, ctx.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < muestras; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / muestras) ** 2;

  const fuente = ctx.createBufferSource();
  fuente.buffer = buffer;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "highpass";
  filtro.frequency.value = 6500;
  const ganancia = ctx.createGain();
  ganancia.gain.value = volumen;
  fuente.connect(filtro).connect(ganancia).connect(destino);
  fuente.start(inicio);
}

const NOTA = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.51 };

export function sonarPremio(nivel: NivelPremio): void {
  const audio = obtenerContexto();
  if (!audio || nivel === "nada") return;
  const { ctx, destino } = audio;
  const t0 = ctx.currentTime + 0.05;

  if (nivel === "reintegro") {
    campana(ctx, destino, NOTA.C6, t0, 0.9, 0.2);
    campana(ctx, destino, NOTA.E6, t0 + 0.16, 1.2, 0.2);
    return;
  }

  // «Jingle Bells» (dominio público): primera frase
  const negra = nivel === "gordo" ? 0.24 : 0.26;
  const melodia: Array<[number, number]> = [
    [NOTA.E5, 1], [NOTA.E5, 1], [NOTA.E5, 2],
    [NOTA.E5, 1], [NOTA.E5, 1], [NOTA.E5, 2],
    [NOTA.E5, 1], [NOTA.G5, 1], [NOTA.C5, 1.5], [NOTA.D5, 0.5], [NOTA.E5, 3],
  ];

  let t = t0;
  for (const [frecuencia, tiempos] of melodia) {
    campana(ctx, destino, frecuencia, t, Math.max(0.6, tiempos * negra * 1.6), 0.22);
    t += tiempos * negra;
  }
  for (let s = 0; s < t - t0; s += negra / 2) cascabel(ctx, destino, t0 + s, 0.05);

  if (nivel === "gordo") {
    // Acorde final brillante
    for (const f of [NOTA.C5, NOTA.E5, NOTA.G5, NOTA.C6]) campana(ctx, destino, f, t, 2.4, 0.14);
  }
}

export function sonarSinPremio(): void {
  const audio = obtenerContexto();
  if (!audio) return;
  const { ctx, destino } = audio;
  const t0 = ctx.currentTime + 0.05;
  campana(ctx, destino, NOTA.G5, t0, 0.8, 0.1);
  campana(ctx, destino, NOTA.E5, t0 + 0.18, 1.1, 0.1);
}

export function sonarAviso(): void {
  const audio = obtenerContexto();
  if (!audio) return;
  const { ctx, destino } = audio;
  campana(ctx, destino, NOTA.C6, ctx.currentTime + 0.02, 0.5, 0.08);
}

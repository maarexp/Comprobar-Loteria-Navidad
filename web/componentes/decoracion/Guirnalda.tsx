import { vars } from "@/logica/estilo";

type Punto = [number, number];

const TRAMOS: Array<[Punto, Punto, Punto]> = [
  [[0, 4], [360, 78], [720, 4]],
  [[720, 4], [1080, 78], [1440, 4]],
];
const POR_TRAMO = 11;
const COLORES = ["oro", "rojo", "verde", "hielo"] as const;

/** Punto de una curva cuadrática de Bézier */
function enCurva([p0, c, p1]: [Punto, Punto, Punto], t: number): Punto {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
}

const BOMBILLAS = TRAMOS.flatMap((tramo, indiceTramo) =>
  Array.from({ length: POR_TRAMO }, (_, i) => {
    const [x, y] = enCurva(tramo, (i + 0.5) / POR_TRAMO);
    const indice = indiceTramo * POR_TRAMO + i;
    return { x, y, indice, color: COLORES[indice % COLORES.length] };
  }),
);

/** Guirnalda de luces que cuelga en la parte superior */
export default function Guirnalda() {
  return (
    <svg
      className="guirnalda"
      viewBox="0 0 1440 120"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id="halo-bombilla" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <path className="guirnalda__cable" d="M0,4 Q360,78 720,4 Q1080,78 1440,4" />
      {BOMBILLAS.map((b) => (
        <g
          key={b.indice}
          className={`bombilla bombilla--${b.color}`}
          transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`}
          style={vars({ "--i": b.indice })}
        >
          <circle className="bombilla__halo" cx="0" cy="18" r="15" filter="url(#halo-bombilla)" />
          <rect className="bombilla__casquillo" x="-4" y="-1" width="8" height="8" rx="2" />
          <ellipse className="bombilla__cristal" cx="0" cy="18" rx="6.5" ry="11" />
          <ellipse className="bombilla__reflejo" cx="-2.2" cy="14" rx="1.6" ry="3.6" />
        </g>
      ))}
    </svg>
  );
}

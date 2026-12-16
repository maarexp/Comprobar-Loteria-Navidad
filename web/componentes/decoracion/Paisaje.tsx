const ABETO =
  "M0,-62 L13,-38 L7,-38 L20,-18 L11,-18 L26,4 L-26,4 L-11,-18 L-20,-18 L-7,-38 L-13,-38 Z";

const ABETOS: Array<{ x: number; y: number; escala: number; lejano?: boolean }> = [
  { x: 120, y: 150, escala: 0.8, lejano: true },
  { x: 170, y: 156, escala: 1.1, lejano: true },
  { x: 330, y: 138, escala: 0.7, lejano: true },
  { x: 1090, y: 140, escala: 0.75, lejano: true },
  { x: 1160, y: 146, escala: 1.05, lejano: true },
  { x: 1300, y: 152, escala: 0.85, lejano: true },
  { x: 230, y: 196, escala: 1.45 },
  { x: 290, y: 204, escala: 1.0 },
  { x: 1220, y: 200, escala: 1.6 },
  { x: 1290, y: 210, escala: 1.1 },
  { x: 1370, y: 206, escala: 1.3 },
];

/** Colinas nevadas con abetos al pie de la página */
export default function Paisaje() {
  return (
    <svg
      className="paisaje"
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="colina-lejana" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fb3e0" stopOpacity="0.45" />
          <stop offset="1" stopColor="#5d74ad" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="colina-media" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cbd8f3" />
          <stop offset="1" stopColor="#a9bbe3" />
        </linearGradient>
        <linearGradient id="colina-cercana" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe7f7" />
        </linearGradient>
        <radialGradient id="estrella-arbol">
          <stop offset="0" stopColor="#fff6d0" />
          <stop offset="0.4" stopColor="#f5c451" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f5c451" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path
        d="M0,150 C180,96 320,120 480,132 C660,146 760,86 960,104 C1140,120 1260,92 1440,118 L1440,260 L0,260 Z"
        fill="url(#colina-lejana)"
      />
      {ABETOS.filter((a) => a.lejano).map((a, i) => (
        <path
          key={`l${i}`}
          d={ABETO}
          className="abeto abeto--lejano"
          transform={`translate(${a.x} ${a.y}) scale(${a.escala})`}
        />
      ))}

      <path
        d="M0,196 C200,150 380,176 560,184 C760,192 900,150 1100,160 C1260,168 1360,150 1440,158 L1440,260 L0,260 Z"
        fill="url(#colina-media)"
      />
      {ABETOS.filter((a) => !a.lejano).map((a, i) => (
        <path
          key={`c${i}`}
          d={ABETO}
          className="abeto"
          transform={`translate(${a.x} ${a.y}) scale(${a.escala})`}
        />
      ))}

      {/* Estrella del abeto grande */}
      <circle className="paisaje__estrella-halo" cx="1220" cy="98" r="22" fill="url(#estrella-arbol)" />
      <path
        className="paisaje__estrella"
        d="M1220,88 L1223,95.5 L1231,96 L1225,101 L1227,109 L1220,104.5 L1213,109 L1215,101 L1209,96 L1217,95.5 Z"
      />

      <path
        d="M0,232 C240,206 420,222 640,226 C860,230 1040,206 1240,212 C1340,215 1400,222 1440,224 L1440,260 L0,260 Z"
        fill="url(#colina-cercana)"
      />
    </svg>
  );
}

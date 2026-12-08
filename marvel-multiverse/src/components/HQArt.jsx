// Drawings for the Headquarters pages: furniture, building outsides and little characters.
// Everything is simple original vector art. Props stand on a floor line: (x = centre, y = floor, s = size).
import { Symbol } from './Emblem.jsx';
import { powerOf } from '../lib/powers.js';

const ink = 'rgba(0,0,0,.35)';

export function Prop({ type, x, y, s = 1, w }) {
  const t = `translate(${x} ${y}) scale(${s})`;
  switch (type) {
    case 'sofa':
      return (
        <g transform={t}>
          <rect x="-46" y="-30" width="92" height="22" rx="8" fill="#7a3b4a" />
          <rect x="-52" y="-18" width="104" height="14" rx="5" fill="#9a4b5c" />
          <rect x="-54" y="-30" width="12" height="26" rx="5" fill="#6a2f3d" />
          <rect x="42" y="-30" width="12" height="26" rx="5" fill="#6a2f3d" />
          <rect x="-48" y="-4" width="6" height="4" fill="#222" />
          <rect x="42" y="-4" width="6" height="4" fill="#222" />
        </g>
      );
    case 'bar':
      return (
        <g transform={t}>
          <rect x="-44" y="-34" width="88" height="34" rx="3" fill="#3b2a20" />
          <rect x="-48" y="-38" width="96" height="6" rx="2" fill="#c9a26b" />
          {[-30, -18, -6, 6, 18].map((bx) => (
            <rect key={bx} x={bx} y="-62" width="6" height="16" rx="2" fill={bx % 12 ? '#5fb3a1' : '#d9a441'} opacity=".85" />
          ))}
          <rect x="-40" y="-46" width="80" height="3" fill="#6b4a32" />
        </g>
      );
    case 'stool':
      return (
        <g transform={t}>
          <rect x="-9" y="-30" width="18" height="5" rx="2" fill="#c9a26b" />
          <rect x="-2" y="-26" width="4" height="26" fill="#888" />
        </g>
      );
    case 'table':
      return (
        <g transform={t}>
          <rect x="-50" y="-26" width="100" height="6" rx="2" fill="#5a4a3a" />
          <rect x="-44" y="-20" width="4" height="20" fill="#3a3028" />
          <rect x="40" y="-20" width="4" height="20" fill="#3a3028" />
        </g>
      );
    case 'chair':
      return (
        <g transform={t}>
          <rect x="-10" y="-40" width="5" height="40" fill="#3a3a44" />
          <rect x="-10" y="-20" width="22" height="5" rx="2" fill="#4a4a58" />
          <rect x="8" y="-16" width="4" height="16" fill="#3a3a44" />
        </g>
      );
    case 'desk':
      return (
        <g transform={t}>
          <rect x="-32" y="-28" width="64" height="6" fill="#6b5236" />
          <rect x="-30" y="-22" width="20" height="22" fill="#5a4430" />
          <rect x="24" y="-22" width="4" height="22" fill="#5a4430" />
          <rect x="-6" y="-46" width="24" height="16" rx="2" fill="#2a3a4a" stroke="#88a" strokeWidth="1" />
        </g>
      );
    case 'screen':
      return (
        <g transform={t}>
          <rect x="-50" y="-86" width="100" height="56" rx="4" fill="#0e2236" stroke="#3fb6ff" strokeWidth="2" />
          <path d="M-40 -48 L-24 -62 L-8 -54 L10 -74 L26 -60 L40 -70" stroke="#5fe0ff" strokeWidth="2" fill="none" />
          <circle cx="-30" cy="-76" r="4" fill="#ff5f7a" />
          <rect x="-3" y="-30" width="6" height="30" fill="#2a3442" />
        </g>
      );
    case 'bench':
      return (
        <g transform={t}>
          <rect x="-50" y="-30" width="100" height="6" fill="#aab4c4" />
          <rect x="-46" y="-24" width="6" height="24" fill="#6a7484" />
          <rect x="40" y="-24" width="6" height="24" fill="#6a7484" />
          <rect x="-30" y="-44" width="14" height="14" rx="2" fill="#5fe0ff" opacity=".7" />
          <circle cx="8" cy="-38" r="7" fill="#ffd23d" opacity=".8" />
          <rect x="22" y="-48" width="6" height="18" rx="2" fill="#8fd18f" />
        </g>
      );
    case 'machine':
      return (
        <g transform={t}>
          <rect x="-22" y="-80" width="44" height="80" rx="4" fill="#2a3240" stroke="#566" />
          {[-66, -54, -42].map((yy) => (
            <rect key={yy} x="-14" y={yy} width="28" height="6" rx="2" fill="#163246" />
          ))}
          <circle cx="-8" cy="-20" r="4" fill="#3ddc84" />
          <circle cx="6" cy="-20" r="4" fill="#ff5f5f" />
        </g>
      );
    case 'armor':
      return (
        <g transform={t}>
          <rect x="-18" y="-6" width="36" height="6" fill="#444" />
          <path d="M-10 -6v-30h-6v-14q0-12 16-12q16 0 16 12v14h-6v30z" fill="#a8232f" stroke="#e6b94a" strokeWidth="2" />
          <circle cx="0" cy="-42" r="4" fill="#9fe8ff" />
          <rect x="-8" y="-76" width="16" height="16" rx="5" fill="#a8232f" stroke="#e6b94a" strokeWidth="2" />
          <rect x="-5" y="-70" width="10" height="3" fill="#9fe8ff" />
        </g>
      );
    case 'crate':
      return (
        <g transform={t}>
          <rect x="-20" y="-30" width="40" height="30" fill="#6b5a3a" stroke="#4a3e28" strokeWidth="2" />
          <path d="M-20 -30L20 0M20 -30L-20 0" stroke="#4a3e28" strokeWidth="2" />
        </g>
      );
    case 'door':
      return (
        <g transform={t}>
          <rect x="-16" y="-66" width="32" height="66" rx="2" fill="#141820" stroke="#667" strokeWidth="2" />
          <rect x="-1" y="-66" width="2" height="66" fill="#667" />
        </g>
      );
    case 'plant':
      return (
        <g transform={t}>
          <path d="M-9 0l-3-16h24l-3 16z" fill="#8a5a3a" />
          <path d="M0 -16c-14-10-14-30 0-38c14 8 14 28 0 38zM0 -18c-20-2-26-18-20-26c10 4 18 14 20 26zM0 -18c20-2 26-18 20-26c-10 4-18 14-20 26z" fill="#3f8f4a" />
        </g>
      );
    case 'lamp':
      return (
        <g transform={t}>
          <rect x="-2" y="-60" width="4" height="60" fill="#777" />
          <path d="M-14 -58h28l-8-16h-12z" fill="#f3d27a" />
          <circle cx="0" cy="-58" r="18" fill="#ffd98a" opacity=".18" />
        </g>
      );
    case 'lamppost':
      return (
        <g transform={t}>
          <rect x="-3" y="-96" width="6" height="96" fill="#333a44" />
          <rect x="-10" y="-104" width="20" height="10" rx="3" fill="#ffe7a0" />
          <circle cx="0" cy="-99" r="22" fill="#ffe7a0" opacity=".2" />
        </g>
      );
    case 'window':
      return (
        <g transform={t}>
          <rect x="-26" y="-92" width="52" height="66" fill="#9fc6e8" opacity=".35" stroke="#cfd8e6" strokeWidth="3" />
          <path d="M0 -92v66M-26 -59h52" stroke="#cfd8e6" strokeWidth="2" />
        </g>
      );
    case 'roundwin':
      return (
        <g transform={t}>
          <circle cx="0" cy="-70" r="56" fill="#f2c86a" opacity=".22" />
          <circle cx="0" cy="-70" r="46" fill="#ffd98a" opacity=".55" stroke="#3a2a1a" strokeWidth="6" />
          <path d="M0 -116v92M-46 -70h92M-32 -102l64 64M32 -102l-64 64" stroke="#3a2a1a" strokeWidth="4" />
          <circle cx="0" cy="-70" r="18" fill="none" stroke="#3a2a1a" strokeWidth="4" />
        </g>
      );
    case 'portal':
      return (
        <g transform={t}>
          <rect x="-30" y="-18" width="60" height="18" fill="#3a4250" />
          <rect x="-6" y="-40" width="12" height="22" fill="#566070" />
          <circle cx="0" cy="-58" r="22" fill="#5fe0ff" opacity=".85" className="hq-glow" />
          <circle cx="0" cy="-58" r="34" fill="#5fe0ff" opacity=".18" />
        </g>
      );
    case 'platform':
      return (
        <g transform={t}>
          <ellipse cx="0" cy="-8" rx="70" ry="12" fill="#2b3a4c" stroke="#9fb7d0" strokeWidth="2" />
          <ellipse cx="0" cy="-14" rx="56" ry="8" fill="#5fe0ff" opacity=".35" className="hq-glow" />
          <path d="M-56 -14v-60M56 -14v-60" stroke="#9fb7d0" strokeWidth="4" />
          <path d="M-56 -74q56 -24 112 0" stroke="#9fb7d0" strokeWidth="4" fill="none" />
        </g>
      );
    case 'rail':
      return (
        <g transform={t}>
          <path d="M-24 0v-30M24 0v-30M-26 -30h52M-26 -16h52" stroke="#8a93a6" strokeWidth="3" />
        </g>
      );
    case 'jet':
      return (
        <g transform={t}>
          <path d="M-110 -40l40-18h120l50 14l10 14l-40 10h-150z" fill="#1d2430" stroke="#8a93a6" strokeWidth="2" />
          <path d="M-30 -58l20-24h30l-6 24z" fill="#2a3240" stroke="#8a93a6" strokeWidth="2" />
          <path d="M60 -44h40" stroke="#5fe0ff" strokeWidth="3" />
          <rect x="-80" y="-24" width="8" height="24" fill="#333" />
          <rect x="60" y="-24" width="8" height="24" fill="#333" />
        </g>
      );
    case 'tree':
      return (
        <g transform={t}>
          <rect x="-5" y="-40" width="10" height="40" fill="#5a3e28" />
          <circle cx="0" cy="-62" r="30" fill="#3f7a3a" />
          <circle cx="-16" cy="-50" r="18" fill="#4a8a42" />
          <circle cx="16" cy="-52" r="20" fill="#356a30" />
        </g>
      );
    case 'tree-xmas':
      return (
        <g transform={t}>
          <path d="M0 -84l26 40h-12l20 30h-68l20-30h-12z" fill="#2f7a3a" />
          <rect x="-5" y="-14" width="10" height="14" fill="#5a3e28" />
          {[[-8, -50, '#ff5f7a'], [10, -34, '#ffd23d'], [-14, -24, '#5fe0ff'], [4, -66, '#ff9a3d']].map(([bx, by, bc], i) => (
            <circle key={i} cx={bx} cy={by} r="4" fill={bc} />
          ))}
          <path d="M0 -92l4 8h-8z" fill="#ffd23d" />
        </g>
      );
    case 'water':
      return (
        <g transform={t}>
          <rect x={-(w || 400) / 2} y="-34" width={w || 400} height="34" fill="#2b5f8a" opacity=".85" />
          <path d={`M${-(w || 400) / 2 + 20} -24h40M${-60} -14h50M${60} -26h46`} stroke="#9fd0ff" strokeWidth="2" opacity=".6" />
        </g>
      );
    case 'dock':
      return (
        <g transform={t}>
          <rect x="-40" y="-40" width="80" height="6" fill="#8a6a4a" />
          <rect x="-36" y="-34" width="4" height="30" fill="#6a4a30" />
          <rect x="32" y="-34" width="4" height="30" fill="#6a4a30" />
        </g>
      );
    case 'shelf':
      return (
        <g transform={t}>
          <rect x="-30" y="-110" width="60" height="110" fill="#4a3424" />
          {[-96, -70, -44, -18].map((sy, i) => (
            <g key={sy}>
              <rect x="-26" y={sy} width="52" height="4" fill="#2e2016" />
              {[-22, -14, -6, 2, 12].map((bx, j) => (
                <rect key={bx} x={bx} y={sy - 18 + ((i + j) % 3) * 2} width="7" height={18 - ((i + j) % 3) * 2} fill={['#a8232f', '#2c5aa0', '#c9a227', '#3f7a3a', '#6b3fa0'][(i + j) % 5]} />
              ))}
            </g>
          ))}
        </g>
      );
    case 'relic':
      return (
        <g transform={t}>
          <rect x="-12" y="-36" width="24" height="36" fill="#3a2e3e" />
          <rect x="-18" y="-40" width="36" height="6" fill="#5a4a5e" />
          <path d="M0 -70l10 12l-10 18l-10 -18z" fill="#c08bff" className="hq-glow" />
          <rect x="-18" y="-80" width="36" height="42" fill="#cfe7ff" opacity=".12" stroke="#cfe7ff" strokeOpacity=".4" />
        </g>
      );
    case 'candles':
      return (
        <g transform={t}>
          <rect x="-12" y="-30" width="24" height="4" fill="#6a5040" />
          <rect x="-3" y="-26" width="6" height="26" fill="#6a5040" />
          {[-10, 0, 10].map((cx) => (
            <g key={cx}>
              <rect x={cx - 2} y="-46" width="4" height="16" fill="#f2e6c8" />
              <ellipse cx={cx} cy="-50" rx="3" ry="5" fill="#ffb347" className="hq-flicker" />
            </g>
          ))}
        </g>
      );
    case 'stairs':
      return (
        <g transform={t}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={-70 + i * 18} y={-12 - i * 14} width={140 - i * 18} height="14" fill={i % 2 ? '#5a3e30' : '#6a4a38'} />
          ))}
          <path d="M-70 -12l120 -98" stroke="#c9a26b" strokeWidth="3" />
        </g>
      );
    case 'rug':
      return <ellipse transform={t} cx="0" cy="-2" rx="60" ry="5" fill="#8a2a3a" stroke="#c9a26b" strokeWidth="2" />;
    case 'cell':
      return (
        <g transform={t}>
          <rect x="-28" y="-80" width="56" height="80" fill="#0e0c14" stroke="#c08bff" strokeWidth="2" />
          {[-18, -6, 6, 18].map((cx) => (
            <rect key={cx} x={cx - 1.5} y="-80" width="3" height="80" fill="#c08bff" opacity=".8" className="hq-glow" />
          ))}
        </g>
      );
    case 'chimney':
      return <rect transform={t} x="-14" y="-50" width="28" height="50" fill="#5a3a2e" stroke="#3a241c" strokeWidth="2" />;
    case 'bed':
      return (
        <g transform={t}>
          <rect x="-46" y="-26" width="92" height="20" rx="4" fill="#d9d2c4" />
          <rect x="-46" y="-40" width="10" height="40" fill="#5a4030" />
          <rect x="-34" y="-34" width="22" height="10" rx="4" fill="#fff" />
          <rect x="-8" y="-28" width="54" height="12" rx="3" fill="#6b5aa8" />
          <rect x="40" y="-14" width="6" height="14" fill="#5a4030" />
        </g>
      );
    case 'chess':
      return (
        <g transform={t}>
          <rect x="-16" y="-24" width="32" height="4" fill="#5a4030" />
          <rect x="-2" y="-20" width="4" height="20" fill="#5a4030" />
          <rect x="-16" y="-30" width="32" height="6" fill="#e8e0d0" />
          <path d="M-8 -30v-8M0 -30v-10M8 -30v-6" stroke="#222" strokeWidth="3" />
        </g>
      );
    case 'board':
      return (
        <g transform={t}>
          <rect x="-46" y="-90" width="92" height="56" fill="#1f3a2a" stroke="#6b4a32" strokeWidth="4" />
          <path d="M-36 -76h40M-36 -64h56M-36 -52h30" stroke="#e8f0e0" strokeWidth="2" opacity=".7" />
        </g>
      );
    case 'hoop':
      return (
        <g transform={t}>
          <rect x="-3" y="-110" width="6" height="110" fill="#777" />
          <rect x="-26" y="-124" width="40" height="28" fill="#eee" stroke="#c33" strokeWidth="2" />
          <ellipse cx="-14" cy="-94" rx="12" ry="3" fill="none" stroke="#e85d1a" strokeWidth="3" />
          <circle cx="-40" cy="-10" r="9" fill="#e85d1a" />
        </g>
      );
    case 'sphere':
      return (
        <g transform={t}>
          <path d="M-110 0q110 -40 220 0" stroke="#3a6aa8" strokeWidth="4" fill="none" />
          <rect x="-4" y="-80" width="8" height="70" fill="#a8b8d0" />
          <rect x="-24" y="-30" width="48" height="10" rx="3" fill="#a8b8d0" />
          <circle cx="0" cy="-90" r="16" fill="#cfe7ff" stroke="#5fa0ff" strokeWidth="3" className="hq-glow" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${-140 + i * 70} -150q${70 - i * 35} 60 ${140 - i * 70} 150`} stroke="#5fa0ff" strokeOpacity=".25" fill="none" />
          ))}
        </g>
      );
    case 'medbed':
      return (
        <g transform={t}>
          <rect x="-50" y="-30" width="100" height="10" rx="3" fill="#cfd8e6" />
          <rect x="-40" y="-20" width="6" height="20" fill="#889" />
          <rect x="34" y="-20" width="6" height="20" fill="#889" />
          <rect x="-50" y="-46" width="30" height="14" rx="3" fill="#2a3a4a" stroke="#5fe0ff" />
        </g>
      );
    case 'arch':
      return (
        <g transform={t}>
          <path d="M-46 0v-60q46 -46 92 0v60" fill="none" stroke="#f4f0e6" strokeWidth="6" />
          {[-40, -20, 0, 20, 40].map((fx, i) => (
            <circle key={fx} cx={fx} cy={-70 - (i % 2) * 10 + Math.abs(fx) * 0.5} r="5" fill={i % 2 ? '#ff9ab0' : '#fff'} />
          ))}
        </g>
      );
    case 'car':
      return (
        <g transform={t}>
          <path d="M-46 -14v-12l14-2l12-14h40l14 14h12v14z" fill="#c2412d" />
          <rect x="-12" y="-38" width="26" height="12" fill="#9fd0ff" opacity=".6" />
          <circle cx="-26" cy="-8" r="8" fill="#222" />
          <circle cx="26" cy="-8" r="8" fill="#222" />
        </g>
      );
    case 'tank':
      return (
        <g transform={t}>
          <rect x="-24" y="-90" width="48" height="84" fill="#5fe0ff" opacity=".12" stroke="#9fe8ff" strokeOpacity=".6" strokeWidth="2" />
          <rect x="-28" y="-6" width="56" height="6" fill="#4a3a4e" />
          <circle cx="-4" cy="-50" r="10" fill="#ff9a3d" opacity=".75" />
          <path d="M-4 -40v22M-14 -30h20" stroke="#ff9a3d" strokeWidth="3" opacity=".75" />
        </g>
      );
    case 'stall':
      return (
        <g transform={t}>
          <rect x="-30" y="-30" width="60" height="30" fill="#4a3a2a" />
          <path d="M-36 -54h72l-6 14h-60z" fill="#e85d1a" />
          <rect x="-34" y="-40" width="4" height="10" fill="#4a3a2a" />
          <rect x="30" y="-40" width="4" height="10" fill="#4a3a2a" />
          <circle cx="-12" cy="-36" r="5" fill="#ffd23d" />
          <circle cx="6" cy="-36" r="5" fill="#8fd18f" />
        </g>
      );
    case 'lights':
      return (
        <g transform={t}>
          <path d="M-90 -100q90 30 180 0" stroke="#555" fill="none" />
          {[-80, -50, -20, 10, 40, 70].map((lx, i) => (
            <circle key={lx} cx={lx} cy={-100 + 10 + 18 - Math.abs(lx) * 0.2} r="4" fill={['#ff5f7a', '#ffd23d', '#5fe0ff', '#3ddc84'][i % 4]} className="hq-flicker" />
          ))}
        </g>
      );
    case 'speaker':
      return (
        <g transform={t}>
          <rect x="-14" y="-52" width="28" height="52" rx="3" fill="#222" />
          <circle cx="0" cy="-36" r="8" fill="#444" />
          <circle cx="0" cy="-14" r="5" fill="#444" />
        </g>
      );
    case 'loom':
      return (
        <g transform={t}>
          <rect x="-90" y="-96" width="180" height="92" rx="8" fill="#2a1d0e" stroke="#c2702a" strokeWidth="3" />
          {[-70, -50, -30, -10, 10, 30, 50, 70].map((lx, i) => (
            <path key={lx} d={`M${lx} -8C${lx} -40 ${lx * 0.3} -60 ${lx * 0.15} -88`} stroke="#7dffb0" strokeWidth="2" fill="none" opacity={0.5 + (i % 3) * 0.2} className="hq-glow" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
          <ellipse cx="0" cy="-88" rx="26" ry="8" fill="#7dffb0" opacity=".7" className="hq-glow" />
        </g>
      );
    case 'statue':
      return (
        <g transform={t}>
          <rect x="-22" y="-14" width="44" height="14" fill="#6a5a46" />
          <path d="M-14 -14v-50q14 -10 28 0v50z" fill="#8a7a62" />
          <circle cx="0" cy="-74" r="10" fill="#8a7a62" />
        </g>
      );
    case 'judge':
      return (
        <g transform={t}>
          <rect x="-60" y="-56" width="120" height="56" fill="#5a3a1e" stroke="#2a1a0c" strokeWidth="2" />
          <rect x="-64" y="-62" width="128" height="8" fill="#7a5230" />
          <circle cx="0" cy="-34" r="12" fill="#c2702a" opacity=".6" />
        </g>
      );
    case 'tv':
      return (
        <g transform={t}>
          <rect x="-30" y="-74" width="60" height="44" rx="6" fill="#4a3018" />
          <rect x="-24" y="-68" width="40" height="32" rx="4" fill="#2a1a0c" />
          <circle cx="-4" cy="-52" r="10" fill="#e07a1a" />
          <path d="M-4 -58v6h4" stroke="#2a1a0c" strokeWidth="2" fill="none" />
          <rect x="-4" y="-30" width="8" height="30" fill="#3a2410" />
        </g>
      );
    case 'clock':
      return (
        <g transform={t}>
          <circle cx="0" cy="-90" r="16" fill="#f3e2c0" stroke="#5a3a1e" strokeWidth="3" />
          <path d="M0 -90v-10M0 -90h7" stroke="#2a1a0c" strokeWidth="2" />
        </g>
      );
    case 'cabinet':
      return (
        <g transform={t}>
          <rect x="-18" y="-110" width="36" height="110" fill="#6b5236" stroke="#3a2a16" />
          {[-96, -70, -44, -18].map((cy) => (
            <rect key={cy} x="-14" y={cy} width="28" height="20" fill="#7a5e3e" stroke="#3a2a16" />
          ))}
        </g>
      );
    default:
      return null;
  }
}

// A little person: original, simple, coloured like them, wearing their power symbol
export function Person({ p, x, y, on, onClick, delay = 0 }) {
  const symbol = powerOf({ id: p.id, name: p.name, description: [] });
  return (
    <g className={`hq-person ${on ? 'on' : ''}`} transform={`translate(${x} ${y})`} onClick={onClick} role="button" aria-label={p.name}>
      <ellipse cx="0" cy="0" rx="16" ry="4" fill={ink} />
      <g className="hq-bob" style={{ animationDelay: `${delay}s` }}>
        <rect x="-9" y="-22" width="7" height="22" rx="3" fill="#1d2230" />
        <rect x="2" y="-22" width="7" height="22" rx="3" fill="#1d2230" />
        <rect x="-14" y="-50" width="28" height="32" rx="10" fill={p.c} stroke="rgba(0,0,0,.4)" />
        <svg x="-9" y="-45" width="18" height="18" viewBox="0 0 100 100" overflow="visible">
          <Symbol kind={symbol} c="rgba(255,255,255,.9)" />
        </svg>
        <circle cx="0" cy="-62" r="12" fill={`color-mix(in srgb, ${p.c} 35%, #f4e6d4)`} stroke="rgba(0,0,0,.4)" />
        <circle cx="-4" cy="-63" r="1.6" fill="#1d1d1d" />
        <circle cx="4" cy="-63" r="1.6" fill="#1d1d1d" />
      </g>
      {on && <circle cx="0" cy="-36" r="40" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="3 5" />}
    </g>
  );
}

// The outside of each building, drawn behind its rooms
export function Shell({ b }) {
  const indoor = b.rooms.filter((r) => !r.outdoor);
  const x0 = Math.min(...indoor.map((r) => r.x)) - 16;
  const x1 = Math.max(...indoor.map((r) => r.x + r.w)) + 16;
  const y0 = Math.min(...indoor.map((r) => r.y)) - 16;
  const y1 = Math.max(...indoor.map((r) => r.y + r.h)) + 16;
  const stars = Array.from({ length: 90 }, (_, i) => [((Math.sin(i * 91.7) + 1) / 2) * 1200, ((Math.sin(i * 37.3) + 1) / 2) * 800, (i % 3) + 1]);
  const skyline = (seed, fill, base, hmax) =>
    Array.from({ length: 16 }, (_, i) => {
      const w = 50 + ((Math.sin(i * seed) + 1) / 2) * 50;
      const h = 80 + ((Math.sin(i * seed * 1.7) + 1) / 2) * hmax;
      return <rect key={i} x={i * 80 - 20} y={base - h} width={w} height={h} fill={fill} />;
    });

  const ground = (y, c = '#2a2a2a') => <rect x="0" y={y} width="1200" height={800 - y} fill={c} />;

  switch (b.shape) {
    case 'tower':
      return (
        <g>
          <g opacity=".5">{skyline(3.1, '#1a2340', 760, 380)}</g>
          {ground(760, '#16181f')}
          <path d={`M${x0} 760V${y0 + 80}L${x0 + 60} ${y0 - 6}H${x1 - 60}L${x1} ${y0 + 80}V760z`} fill="#c8ced8" opacity=".14" />
          <rect x={x0} y={y0 + 80} width={x1 - x0} height={760 - y0 - 80} fill="#2a3346" stroke="#8a96ac" strokeWidth="3" />
          <rect x={x1} y="240" width="140" height="10" fill="#8a96ac" />
          <text x={x1 + 70} y="232" textAnchor="middle" className="hq-sign">landing pad</text>
          <rect x={(x0 + x1) / 2 - 4} y={y0 - 60} width="8" height="70" fill="#8a96ac" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={x0 + 20} y={526 + i * 12} width={x1 - x0 - 40} height="6" fill="#ffd98a" opacity={0.12 + (i % 3) * 0.08} />
          ))}
          <circle cx={(x0 + x1) / 2} cy="575" r="20" fill="#5fe0ff" opacity=".6" className="hq-glow" />
          <text x={(x0 + x1) / 2} y="618" textAnchor="middle" className="hq-sign">… 80 more floors …</text>
        </g>
      );
    case 'compound':
      return (
        <g>
          <rect x="0" y="480" width="1200" height="320" fill="#4f7a3e" />
          <path d="M0 520q300 -50 600 -10t600 -20V480H0z" fill="#3f6a32" opacity=".5" />
          <rect x={x0} y={y0} width={x1 - x0 - 230} height={480 - y0} fill="#d9dde3" stroke="#9aa3b0" strokeWidth="3" />
          <path d={`M${x1 - 236} 480V${y0 + 40}q118 -110 236 0V480z`} fill="#cfd4dc" stroke="#9aa3b0" strokeWidth="3" />
          <rect x={x0} y={y0 - 14} width={x1 - x0 - 230} height="14" fill="#aeb6c2" />
          <text x={x0 + 12} y={y0 - 22} className="hq-sign dark">AVENGERS</text>
        </g>
      );
    case 'townhouse':
      return (
        <g>
          <rect x="0" y="100" width={x0 - 6} height="640" fill="#2a2034" opacity=".7" />
          <rect x={x1 + 6} y="160" width={1200 - x1} height="580" fill="#2a2034" opacity=".7" />
          {ground(740, '#1a1620')}
          <rect x={x0} y={y0} width={x1 - x0} height={610 - y0} fill="#6a3e2e" stroke="#3a2018" strokeWidth="4" />
          <rect x={x0 - 10} y={y0 - 12} width={x1 - x0 + 20} height="14" fill="#8a5a42" />
          <rect x={x0} y="610" width={x1 - x0} height="140" fill="#2a1e1a" />
          <path d={`M${x1 - 70} 610l20 -14h50v14z`} fill="#8a5a42" />
          <text x={(x0 + x1) / 2} y="780" textAnchor="middle" className="hq-sign">Bleecker Street</text>
        </g>
      );
    case 'mansion':
      return (
        <g>
          <rect x="0" y="545" width="1200" height="255" fill="#3a2a1e" />
          <rect x="0" y="530" width="1200" height="20" fill="#4a7a3a" />
          <rect x={x0} y="236" width={760 - x0 + 16} height="300" fill="#b99a74" stroke="#6a5038" strokeWidth="3" />
          <path d={`M${x0 - 20} 238L${x0 + 140} 140L${x0 + 300} 238zM${x0 + 280} 238L${x0 + 450} 120L${x0 + 620} 238z`} fill="#4a3a3a" stroke="#2a1e1e" strokeWidth="3" />
          <rect x={x0 + 420} y="96" width="26" height="50" fill="#6a4a38" />
          <circle cx={x0 + 450} cy="190" r="16" fill="#ffd98a" opacity=".55" stroke="#4a3a2a" strokeWidth="3" />
          <path d={`M${x0} 536h${760 - x0 + 16}`} stroke="#6a5038" strokeWidth="6" />
        </g>
      );
    case 'skyscraper':
      return (
        <g>
          <g opacity=".45">{skyline(2.3, '#1d2c4a', 760, 420)}</g>
          {ground(760, '#1a1d24')}
          <rect x={x0} y={y0} width={x1 - x0} height={760 - y0} fill="#3a4d6a" stroke="#9fb7d0" strokeWidth="3" />
          {Array.from({ length: 13 }, (_, i) => (
            <g key={i}>
              {Array.from({ length: 8 }, (_, j) => (
                <rect key={j} x={x0 + 24 + j * 40} y={478 + i * 12} width="24" height="6" fill="#ffe7a0" opacity={((i * 7 + j * 3) % 5) / 8} />
              ))}
            </g>
          ))}
          <rect x={x0 - 14} y={y0 + 100} width="10" height="14" fill="#9fb7d0" />
          <text x={(x0 + x1) / 2} y="630" textAnchor="middle" className="hq-sign">BAXTER</text>
        </g>
      );
    case 'head':
      return (
        <g>
          {stars.map(([sx, sy, r], i) => (
            <circle key={i} cx={sx} cy={sy} r={r * 0.6} fill="#fff" opacity={0.3 + r * 0.15} />
          ))}
          <path
            d="M250 640C170 520 200 330 290 230C380 120 560 80 720 110C880 140 1010 250 1000 390C995 470 960 520 980 560C1000 600 970 640 920 650L880 700C800 740 650 730 560 700C450 690 330 720 250 640z"
            fill="#4a3a30"
            stroke="#2a1e18"
            strokeWidth="6"
          />
          <path d="M300 300c80 -60 200 -90 320 -80M330 620c120 40 280 50 420 10M900 300c40 60 50 120 40 180" stroke="#6a5444" strokeWidth="10" fill="none" opacity=".6" />
          {[[280, 600], [960, 420], [870, 680], [600, 150]].map(([lx, ly], i) => (
            <circle key={i} cx={lx} cy={ly} r="6" fill="#ff9a3d" className="hq-flicker" />
          ))}
        </g>
      );
    case 'office':
      return (
        <g>
          {[0, 1].map((side) => (
            <g key={side} opacity=".55">
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x={side ? x1 + 20 : 0} y={60 + i * 60} width={side ? 1200 - x1 - 20 : x0 - 20} height="34" fill="#c2702a" opacity={0.15 + (i % 2) * 0.1} />
              ))}
            </g>
          ))}
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#5a3a1e" stroke="#2a1a0c" strokeWidth="4" />
          <text x={(x0 + x1) / 2} y={y1 + 32} textAnchor="middle" className="hq-sign">and it goes on like this for ever</text>
        </g>
      );
    default:
      return null;
  }
}

/**
 * Globos de fiesta (látex brillante) dibujados en SVG: sueltos, con lunares o en racimo.
 */
// [luz, color, sombra]
const COLORS = {
  red: ['#ff8a8a', '#f0203c', '#97001f'],
  blue: ['#8fd0ff', '#1e86f0', '#0a3f9c'],
  yellow: ['#fff3a0', '#ffc915', '#cf7f00'],
  green: ['#b4f5a0', '#35bf4c', '#0b6e30'],
  pink: ['#ffc4de', '#ff5fa2', '#b81763'],
  purple: ['#dcb8ff', '#9a45e8', '#4f1394'],
  orange: ['#ffd09a', '#ff8420', '#b84500'],
};
const NAMES = Object.keys(COLORS);
const BODY = 'M50 3 C78 3 97 26 97 54 C97 84 72 108 54 118 L46 118 C28 108 3 84 3 54 C3 26 22 3 50 3 Z';
const DOTS = [[24, 34], [52, 22], [78, 40], [38, 60], [66, 66], [16, 66], [88, 72], [48, 92], [28, 88], [70, 96]];

let nextId = 0;

function shuffledColors() {
  return [...NAMES].sort(() => Math.random() - 0.5);
}

function balloon(name, dotted) {
  const [light, main, dark] = COLORS[name];
  const id = `globo${nextId++}`;
  return `
    <defs>
      <radialGradient id="${id}a" cx="36%" cy="27%" r="78%">
        <stop offset="0" stop-color="${light}" /><stop offset="0.38" stop-color="${main}" /><stop offset="1" stop-color="${dark}" />
      </radialGradient>
      <radialGradient id="${id}b" cx="44%" cy="42%" r="58%">
        <stop offset="0.78" stop-color="${light}" stop-opacity="0" /><stop offset="1" stop-color="${light}" stop-opacity="0.55" />
      </radialGradient>
      <radialGradient id="${id}c">
        <stop offset="0" stop-color="#fff" stop-opacity="0.95" /><stop offset="0.45" stop-color="#fff" stop-opacity="0.55" /><stop offset="1" stop-color="#fff" stop-opacity="0" />
      </radialGradient>
      ${dotted ? `<clipPath id="${id}d"><path d="${BODY}" /></clipPath>` : ''}
    </defs>
    <path d="M47 116 C46 121 43 124 40 127 C46 129 54 129 60 127 C57 124 54 121 53 116 Z" fill="${dark}" />
    <path d="${BODY}" fill="url(#${id}a)" />
    ${dotted ? `<g clip-path="url(#${id}d)" fill="#fff" fill-opacity="0.8">${DOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" />`).join('')}</g>` : ''}
    <path d="${BODY}" fill="url(#${id}b)" />
    <ellipse cx="30" cy="31" rx="11" ry="19" transform="rotate(32 30 31)" fill="url(#${id}c)" />
    <ellipse cx="78" cy="80" rx="4" ry="11" transform="rotate(28 78 80)" fill="url(#${id}c)" opacity="0.45" />
    <ellipse cx="50" cy="117" rx="6" ry="2.2" fill="${main}" />`;
}

const ribbon = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="1.6" stroke-linecap="round" />`;

/** Globo suelto. width en px. */
export function singleBalloon(width) {
  const [color] = shuffledColors();
  return `<svg viewBox="0 0 100 230" width="${width}" style="display:block;overflow:visible;" aria-hidden="true">
    ${ribbon('M50 127 C42 146 60 156 50 174 C42 188 58 200 50 228')}
    ${balloon(color, Math.random() < 0.3)}
  </svg>`;
}

/** Globo sin hilo, para reventar. Devuelve también su color para los pedacitos. */
export function popBalloon() {
  const [color] = shuffledColors();
  return {
    color: COLORS[color][1],
    svg: `<svg viewBox="0 0 100 130" width="100%" style="display:block;overflow:visible;" aria-hidden="true">${balloon(color, Math.random() < 0.3)}</svg>`,
  };
}

/** Tres globos de colores distintos atados juntos. width en px. */
export function balloonBunch(width) {
  const [a, b, c] = shuffledColors();
  const place = (x, y, angle, content) => `<g transform="translate(${x} ${y}) rotate(${angle} 50 120)">${content}</g>`;
  return `<svg viewBox="0 0 200 290" width="${width}" style="display:block;overflow:visible;" aria-hidden="true">
    ${ribbon('M62 148 C70 180 92 200 100 224')}
    ${ribbon('M138 148 C130 180 108 200 100 224')}
    ${ribbon('M100 172 C96 190 104 206 100 224 C92 244 110 262 100 288')}
    ${place(12, 28, -16, balloon(a, false))}
    ${place(88, 28, 16, balloon(b, false))}
    ${place(50, 46, 0, balloon(c, true))}
  </svg>`;
}

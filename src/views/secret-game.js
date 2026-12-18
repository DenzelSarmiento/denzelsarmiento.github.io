/**
 * Juego secreto del cumpleaños: reventar los globos que tapan una foto.
 * Se abre encima de la vista, así no se pierde el avance del rompecabezas.
 */
import { secret } from '../data/memories.js';
import { popBalloon, balloonBunch } from '../effects/balloons.js';
import { throwConfetti } from '../effects/confetti.js';
import { startShootingStars } from '../effects/space-effects.js';
import { playPop } from '../audio/music.js';

const COLS = 5;
const ROWS = 6;
const TOTAL = COLS * ROWS;
const MAX_BLUR = 18; // px; la foto se aclara a medida que se revientan

// Gorrito de fiesta: un dibujo puesto encima, la foto no se modifica.
// Su posición (en secret-game.css) está calculada para esta foto.
const PARTY_HAT = `
  <svg class="secret-hat" viewBox="0 0 100 120" aria-hidden="true">
    <defs>
      <linearGradient id="gorrito"><stop offset="0" stop-color="#ff8fb5" /><stop offset="0.5" stop-color="#f43f7a" /><stop offset="1" stop-color="#b3154f" /></linearGradient>
      <clipPath id="gorrito-forma"><path d="M50 14 L90 106 Q50 122 10 106 Z" /></clipPath>
    </defs>
    <g clip-path="url(#gorrito-forma)">
      <rect width="100" height="125" fill="url(#gorrito)" />
      <g fill="none" stroke="#ffd84d" stroke-width="7"><path d="M30 42 Q50 54 72 42" /><path d="M16 70 Q50 88 84 70" /></g>
      <g fill="#fff"><circle cx="50" cy="64" r="4.5" /><circle cx="35" cy="94" r="5" /><circle cx="55" cy="99" r="5" /><circle cx="74" cy="92" r="5" /></g>
    </g>
    <g fill="#ffe27a"><circle cx="50" cy="14" r="10" /><circle cx="42" cy="9" r="6" /><circle cx="58" cy="9" r="6" /><circle cx="50" cy="4" r="6" /><circle cx="43" cy="19" r="6" /><circle cx="57" cy="19" r="6" /></g>
  </svg>`;

export function openSecretGame(view) {
  const overlay = document.createElement('section');
  overlay.className = 'secret-game hearts-bg';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Juego secreto');
  overlay.innerHTML = `
    <button type="button" class="glass-bubble bday-back secret-close" aria-label="Volver">
      <span class="material-icons-round" style="font-size:18px;">arrow_back</span>
    </button>
    <h2 class="secret-title">Jiji una pequeñita sorpresa mi vida</h2>
    <p class="bday-hint" aria-live="polite">Revienta todos los globos</p>
    <div class="secret-board">
      ${['tl', 'tr', 'bl', 'br'].map((corner) => `<div class="secret-bunch is-${corner}">${balloonBunch(100)}</div>`).join('')}
      <div class="secret-photo"><img src="${secret.photo}" alt="Foto sorpresa" draggable="false" /></div>
      ${PARTY_HAT}
    </div>
    <p class="font-serif secret-message"></p>
  `;
  view.appendChild(overlay);
  startShootingStars(overlay, 'birthday');

  const board = overlay.querySelector('.secret-board');
  const photo = overlay.querySelector('.secret-photo img');
  const hint = overlay.querySelector('.bday-hint');
  let left = TOTAL;

  for (let i = 0; i < TOTAL; i++) {
    const row = Math.floor(i / COLS);
    const col = i % COLS;
    const { svg, color } = popBalloon();
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'secret-balloon';
    el.setAttribute('aria-label', 'Globo');
    // Filas alternadas para que no queden huecos
    el.style.left = `${8 + col * 19 + (row % 2 ? 8 : 0)}%`;
    el.style.top = `${8 + row * 16.5}%`;
    el.style.setProperty('--tilt', `${Math.random() * 24 - 12}deg`);
    el.style.animationDelay = `${-Math.random() * 3}s`;
    el.innerHTML = svg;
    const pop = () => {
      if (el.disabled) return;
      el.disabled = true;
      burst(board, el, color);
      el.remove();
      playPop();
      left -= 1;
      photo.style.filter = left ? `blur(${4 + (MAX_BLUR - 4) * (left / TOTAL)}px)` : 'none';
      hint.textContent = left ? (left === 1 ? 'Falta uno' : `Faltan ${left}`) : '';
      if (!left) reveal();
    };
    el.addEventListener('pointerdown', pop);
    el.addEventListener('click', pop); // teclado
    board.appendChild(el);
  }

  function reveal() {
    overlay.classList.add('is-revealed');
    overlay.querySelector('.secret-message').textContent = secret.message;
    throwConfetti(overlay);
  }

  const close = overlay.querySelector('.secret-close');
  close.focus({ preventScroll: true });
  close.addEventListener('click', () => {
    if (overlay.classList.contains('is-closing')) return;
    overlay.classList.add('is-closing');
    startShootingStars(view, 'birthday');
    setTimeout(() => {
      overlay.remove();
      document.getElementById('secret-flower')?.focus({ preventScroll: true });
    }, 300);
  });
}

function burst(board, el, color) {
  const x = el.offsetLeft;
  const y = el.offsetTop;
  for (let i = 0; i < 9; i++) {
    const piece = document.createElement('span');
    piece.className = 'secret-shard';
    piece.style.cssText = `left:${x}px;top:${y}px;background:${color};`;
    board.appendChild(piece);
    const angle = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
    const distance = 34 + Math.random() * 34;
    piece.animate([
      { transform: 'translate(-50%, -50%) scale(1.2)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance + 26}px) rotate(${Math.random() * 360}deg) scale(0.4)`, opacity: 0 },
    ], { duration: 420 + Math.random() * 180, easing: 'cubic-bezier(0.1, 0.8, 0.4, 1)', fill: 'forwards' })
      .onfinish = () => piece.remove();
  }
}

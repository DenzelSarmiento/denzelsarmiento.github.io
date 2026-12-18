/**
 * Interior del baúl: cada fecha especial es una tarjeta.
 */
import { baulItems } from '../data/baul.js';
import { birthday, isBirthdayOpen } from '../data/birthday.js';
import { startShootingStars, initParallax, cleanupAllEffects } from '../effects/space-effects.js';

export function renderConstellations(app, { onConstellationSelect, onBirthday, onBack }) {
  app.innerHTML = `
    <div class="view-container hearts-bg view-enter" id="constellations-view">
      <div class="stars animate-pulse-slow"></div>

      <header class="baul-header">
        <h1>Nuestro lugar para guardar<br>recuerdos mi amor</h1>
      </header>

      <main class="baul-main">
        <div class="baul-grid">
          ${baulItems.map(renderCard).join('')}
        </div>
      </main>

      <footer class="baul-footer">
        <button type="button" id="constellation-back-btn" class="glass-bubble baul-back">Volver al inicio</button>
      </footer>
    </div>
  `;

  const view = document.getElementById('constellations-view');
  startShootingStars(view, 'hearts');
  initParallax(view);

  let leaving = false;
  function leave(next) {
    if (leaving) return;
    leaving = true;
    cleanupAllEffects(view);
    view.style.animation = 'fade-in 0.4s ease reverse forwards';
    setTimeout(next, 400);
  }

  view.querySelectorAll('.baul-card').forEach((card) => {
    const item = baulItems[card.dataset.index];
    card.addEventListener('click', () => {
      if (item.kind === 'constellation') return leave(() => onConstellationSelect(item.id));
      if (item.kind === 'birthday' && isBirthdayOpen()) return leave(onBirthday);
      card.classList.remove('animate-shake');
      void card.offsetWidth; // reinicia la animación
      card.classList.add('animate-shake');
    });
    if (item.kind === 'birthday') startCountdown(card);
  });

  document.getElementById('constellation-back-btn').addEventListener('click', () => leave(onBack));
}

function renderCard(item, index) {
  const locked = item.kind === 'locked';
  return `
    <button type="button" class="baul-card${locked ? ' is-locked' : ''}" data-index="${index}">
      <span class="material-icons-round baul-card-lock" aria-label="Bloqueado">lock</span>
      <span class="baul-card-emoji" aria-hidden="true">${item.emoji}</span>
      <span class="baul-card-date">${item.date}</span>
      <span class="baul-card-text">${locked ? item.message : item.title}</span>
      ${item.kind === 'birthday' ? '<span class="baul-card-countdown"></span>' : ''}
    </button>`;
}

function startCountdown(card) {
  const label = card.querySelector('.baul-card-countdown');
  const pad = (n) => String(n).padStart(2, '0');
  let timer = null;

  function update() {
    if (!card.isConnected) return clearInterval(timer);
    const open = isBirthdayOpen();
    card.classList.toggle('is-locked', !open);
    card.classList.toggle('is-special', open);
    if (open) {
      label.textContent = 'Ábrelo, mi amor';
      return clearInterval(timer);
    }
    const s = Math.max(0, Math.ceil((birthday.opensAt - Date.now()) / 1000));
    label.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }

  timer = setInterval(update, 1000);
  update();
}

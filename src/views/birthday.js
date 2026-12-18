/**
 * Vista de cumpleaños: armar nuestra foto → confeti → carta
 */
import { birthday } from '../data/birthday.js';
import { birthdayLetter, birthdayPhoto } from '../data/memories.js';
import { openSecretGame } from './secret-game.js';
import { throwConfetti } from '../effects/confetti.js';
import { mountPuzzle } from './puzzle.js';
import { startShootingStars, cleanupAllEffects } from '../effects/space-effects.js';

export function renderBirthday(app, { onBack }) {
  app.innerHTML = `
    <div class="view-container hearts-bg view-enter" id="birthday-view">
      <div class="stars"></div>

      <header class="bday-header">
        <button type="button" id="birthday-back-btn" class="glass-bubble clickable bday-back" aria-label="Volver">
          <span class="material-icons-round" style="font-size:18px;">arrow_back</span>
        </button>
      </header>

      <main class="bday-stage">
        <h1 class="font-serif bday-title" id="bday-title">Arma nuestra foto</h1>
        <p class="bday-hint" id="bday-hint" aria-live="polite">Un pequeño rompecabezas hermoso<br>(porque estás tú en la foto :3)<br>(PD: Al completarlo conseguirás mi cartita)</p>

        <div class="puzzle-secret font-serif" aria-hidden="true">
          ${birthday.secret.map((letter) => `<span>${letter}</span>`).join('')}
        </div>

        <div class="puzzle" id="puzzle"></div>

        <div class="bday-actions">
          <button type="button" id="puzzle-hint" class="glass-bubble">Ver la foto un momento</button>
          <button type="button" id="bday-open-letter" class="bday-cta">Abrir tu carta</button>
        </div>
      </main>

      <!-- El girasol escondido abre el juego secreto -->
      <button type="button" class="secret-flower" id="secret-flower" aria-label="Girasol">🌻</button>

      <section class="bday-letter-overlay" id="bday-letter" role="dialog" aria-modal="true" aria-label="Carta de cumpleaños">
        <article class="bday-paper">
          <h2>${birthdayLetter.title}</h2>
          ${birthdayLetter.paragraphs.map((p) => `<p>${p}</p>`).join('')}
        </article>
        <button type="button" id="bday-close-letter" class="bday-cta">Cerrar la carta</button>
      </section>
    </div>
  `;

  const view = document.getElementById('birthday-view');
  const title = document.getElementById('bday-title');
  const openLetter = document.getElementById('bday-open-letter');
  const letter = document.getElementById('bday-letter');

  startShootingStars(view, 'birthday');

  const letters = [...view.querySelectorAll('.puzzle-secret span')];
  const puzzle = mountPuzzle(document.getElementById('puzzle'), birthdayPhoto, {
    onProgress: (placed, total) => {
      const lit = Math.floor((placed / total) * letters.length);
      letters.forEach((el, i) => el.classList.toggle('is-lit', i < lit));
    },
    onComplete: () => setTimeout(celebrate, 700),
  });
  document.getElementById('puzzle-hint').addEventListener('click', puzzle.peek);

  document.getElementById('secret-flower').addEventListener('click', () => openSecretGame(view));

  function celebrate() {
    if (!view.isConnected) return;
    view.classList.add('is-celebrating');
    title.textContent = birthday.title;
    throwConfetti(view);
  }

  openLetter.addEventListener('click', () => {
    letter.classList.add('is-open');
    letter.scrollTop = 0;
    document.getElementById('bday-close-letter').focus({ preventScroll: true });
  });
  document.getElementById('bday-close-letter').addEventListener('click', () => {
    letter.classList.remove('is-open');
    openLetter.focus();
  });

  document.getElementById('birthday-back-btn').addEventListener('click', () => {
    cleanupAllEffects(view);
    view.style.animation = 'fade-in 0.3s ease reverse forwards';
    setTimeout(() => onBack(), 300);
  });
}

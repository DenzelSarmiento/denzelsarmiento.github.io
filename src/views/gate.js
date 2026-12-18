/**
 * Contraseña del baúl (4 números)
 */
import { unlock } from '../data/memories.js';
import { startShootingStars, cleanupAllEffects } from '../effects/space-effects.js';

const LENGTH = 4;

export function renderGate(app, { onUnlock }) {
  app.innerHTML = `
    <div class="view-container hearts-bg view-enter" id="gate-view">
      <div class="stars"></div>
      <main class="gate">
        <span class="material-icons-round gate-icon" aria-hidden="true">favorite</span>
        <h1 class="font-serif">Solo para ti, mi amor</h1>
        <label for="gate-input" id="gate-message" aria-live="polite">Escribe nuestra contraseña</label>
        <input id="gate-input" type="password" inputmode="numeric" maxlength="${LENGTH}" autocomplete="off" />
      </main>
    </div>
  `;

  const view = document.getElementById('gate-view');
  const input = document.getElementById('gate-input');
  const message = document.getElementById('gate-message');
  startShootingStars(view, 'hearts');
  input.focus({ preventScroll: true });

  function leave(next) {
    input.blur();
    window.scrollTo(0, 0); // por si el teclado movió la página
    cleanupAllEffects(view);
    view.style.animation = 'fade-in 0.4s ease reverse forwards';
    setTimeout(next, 400);
  }

  input.addEventListener('input', async () => {
    input.value = input.value.replace(/\D/g, '');
    if (input.value.length < LENGTH || input.readOnly) return;
    input.readOnly = true; // con disabled, iPhone cierra el teclado
    if (await unlock(input.value)) {
      message.textContent = 'Bienvenida a nuestro baúl';
      leave(onUnlock);
      return;
    }
    message.textContent = 'Esa no es, inténtalo otra vez';
    input.readOnly = false;
    input.value = '';
    input.focus();
    input.classList.remove('animate-shake');
    void input.offsetWidth; // reinicia la animación
    input.classList.add('animate-shake');
  });
}

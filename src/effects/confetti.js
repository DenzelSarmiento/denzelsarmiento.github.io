/** Explosión de confeti desde el centro de un contenedor. */
const CONFETTI_COLORS = ['#fb7185', '#fda4af', '#e11d48', '#ffffff', '#facc15'];

export function throwConfetti(container) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement('span');
    piece.className = 'bday-confetti';
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    container.appendChild(piece);

    const x = (Math.random() - 0.5) * Math.min(window.innerWidth, 900);
    const up = -(120 + Math.random() * 280);
    const spin = Math.random() * 900 - 450;
    piece.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${x * 0.8}px,${up}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.3, easing: 'ease-in' },
      { transform: `translate(${x}px,70vh) rotate(${spin}deg)`, opacity: 0 },
    ], { duration: 2600 + Math.random() * 1800, easing: 'ease-out', fill: 'forwards' })
      .onfinish = () => piece.remove();
  }
}

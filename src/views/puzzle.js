/**
 * Rompecabezas de intercambio: se arrastra una pieza sobre otra (o se tocan las dos)
 * y cambian de lugar. Las que quedan bien puestas se fijan.
 */
const COLS = 4;
const ROWS = 5;
const TOTAL = COLS * ROWS;
const DRAG_THRESHOLD = 6; // px antes de considerar que es un arrastre y no un toque

/** Orden al azar en el que ninguna pieza empieza en su sitio. */
function shuffledSlots() {
  const slots = Array.from({ length: TOTAL }, (_, i) => i);
  do {
    for (let i = TOTAL - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }
  } while (slots.some((slot, i) => slot === i));
  return slots;
}

export function mountPuzzle(board, photo, { onProgress, onComplete }) {
  const slots = shuffledSlots(); // slots[pieza] = casilla donde está
  let selected = null;
  let drag = null;
  let ignoreClick = false;
  let peekTimer = null;

  const pieces = slots.map((_, home) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'puzzle-piece';
    el.dataset.piece = home;
    el.setAttribute('aria-label', `Pieza ${home + 1}`);
    const col = home % COLS;
    const row = Math.floor(home / COLS);
    el.style.width = `${100 / COLS}%`;
    el.style.height = `${100 / ROWS}%`;
    el.style.backgroundImage = `url("${photo}")`;
    el.style.backgroundSize = `${COLS * 100}% ${ROWS * 100}%`;
    el.style.backgroundPosition = `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`;
    board.appendChild(el);
    return el;
  });

  const preview = document.createElement('img');
  preview.className = 'puzzle-peek';
  preview.src = photo;
  preview.alt = '';
  preview.draggable = false;
  board.appendChild(preview);

  const isPlaced = (piece) => slots[piece] === piece;

  function layout() {
    pieces.forEach((el, piece) => {
      el.style.left = `${(slots[piece] % COLS) * (100 / COLS)}%`;
      el.style.top = `${Math.floor(slots[piece] / COLS) * (100 / ROWS)}%`;
      el.classList.toggle('is-placed', isPlaced(piece));
    });
  }

  function select(piece) {
    if (selected !== null) pieces[selected].classList.remove('is-selected');
    selected = piece;
    if (piece !== null) pieces[piece].classList.add('is-selected');
  }

  function swap(a, b) {
    select(null);
    [slots[a], slots[b]] = [slots[b], slots[a]];
    layout();
    const placed = slots.filter((_, piece) => isPlaced(piece)).length;
    onProgress(placed, TOTAL);
    if (placed === TOTAL) onComplete();
  }

  board.addEventListener('pointerdown', (e) => {
    ignoreClick = false;
    const el = e.target.closest('.puzzle-piece');
    if (!el || drag || isPlaced(Number(el.dataset.piece))) return;
    drag = { el, piece: Number(el.dataset.piece), id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    el.setPointerCapture(e.pointerId);
  });

  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!drag.moved) {
      drag.moved = true;
      select(null);
      drag.el.classList.add('is-dragging');
    }
    drag.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.07)`;
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { el, piece, moved } = drag;
    drag = null;
    if (!moved) return; // fue un toque: lo resuelve "click"
    ignoreClick = true;
    // Se busca por coordenadas, no con elementFromPoint: así no estorba la pieza arrastrada
    const box = board.getBoundingClientRect();
    const col = Math.floor(((e.clientX - box.left) / box.width) * COLS);
    const row = Math.floor(((e.clientY - box.top) / box.height) * ROWS);
    el.classList.remove('is-dragging');
    el.style.transform = '';
    const inside = col >= 0 && col < COLS && row >= 0 && row < ROWS;
    if (e.type === 'pointercancel' || !inside) return;
    const target = slots.indexOf(row * COLS + col);
    if (target !== piece && !isPlaced(target)) swap(piece, target);
  }
  board.addEventListener('pointerup', endDrag);
  board.addEventListener('pointercancel', endDrag);

  board.addEventListener('click', (e) => {
    const el = e.target.closest('.puzzle-piece');
    if (!el || ignoreClick) return;
    const piece = Number(el.dataset.piece);
    if (isPlaced(piece)) return;
    if (selected === null) select(piece);
    else if (selected === piece) select(null);
    else swap(selected, piece);
  });

  layout();

  return {
    peek() {
      preview.classList.add('is-visible');
      clearTimeout(peekTimer);
      peekTimer = setTimeout(() => preview.classList.remove('is-visible'), 1800);
    },
  };
}

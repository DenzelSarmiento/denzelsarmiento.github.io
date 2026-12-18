/**
 * Botón de música (arriba a la derecha) con selector de canciones y volumen.
 */
import { tracks } from '../data/music.js';
import { play, pause, setTrack, setVolume, subscribe, getState } from '../audio/music.js';

export function mountMusicPlayer() {
  const root = document.createElement('div');
  root.className = 'music';
  root.innerHTML = `
    <button type="button" class="music-toggle" aria-label="Música" aria-expanded="false" aria-controls="music-panel">
      <span class="material-icons-round" aria-hidden="true">music_note</span>
    </button>
    <div class="music-panel" id="music-panel" hidden>
      <ul class="music-list">
        ${tracks.map((t) => `
          <li><button type="button" class="music-track" data-id="${t.id}">
            <span class="material-icons-round" aria-hidden="true"></span>
            <span><strong>${t.title}</strong><small>${t.author}</small></span>
          </button></li>`).join('')}
      </ul>
      <div class="music-controls">
        <button type="button" class="music-play"><span class="material-icons-round" aria-hidden="true"></span></button>
        <span class="material-icons-round music-volume-icon" aria-hidden="true"></span>
        <input type="range" class="music-volume" min="0" max="100" step="1" aria-label="Volumen" />
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const toggle = root.querySelector('.music-toggle');
  const panel = root.querySelector('.music-panel');
  const playButton = root.querySelector('.music-play');
  const volume = root.querySelector('.music-volume');

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('pointerdown', (e) => {
    if (!root.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  root.querySelectorAll('.music-track').forEach((button) => {
    button.addEventListener('click', () => {
      setTrack(button.dataset.id);
      play();
    });
  });
  playButton.addEventListener('click', () => (getState().playing ? pause() : play()));
  volume.addEventListener('input', () => setVolume(volume.value / 100));

  subscribe((state) => {
    root.classList.toggle('is-playing', state.playing);
    root.querySelectorAll('.music-track').forEach((button) => {
      const current = button.dataset.id === state.trackId;
      button.classList.toggle('is-current', current);
      button.setAttribute('aria-pressed', String(current));
      button.firstElementChild.textContent = current && state.playing ? 'graphic_eq' : 'music_note';
    });
    playButton.firstElementChild.textContent = state.playing ? 'pause' : 'play_arrow';
    playButton.setAttribute('aria-label', state.playing ? 'Pausar' : 'Reproducir');
    root.querySelector('.music-volume-icon').textContent = state.volume === 0 ? 'volume_off' : state.volume < 0.5 ? 'volume_down' : 'volume_up';
    volume.value = Math.round(state.volume * 100);
    volume.style.setProperty('--level', `${state.volume * 100}%`);
  });
}

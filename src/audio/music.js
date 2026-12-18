/**
 * Reproductor de música. Usa Web Audio porque en iPhone <audio>.volume no se puede cambiar.
 */
import { tracks, DEFAULT_TRACK } from '../data/music.js';

const VOLUME_KEY = 'baul-volumen';
const listeners = new Set();
const state = { trackId: DEFAULT_TRACK, playing: false, volume: readVolume() };

let context = null;
let gain = null;
let source = null;
let loadedId = null; // canción que tiene "source"
let request = 0; // descarta cargas viejas si se cambia rápido de canción

function readVolume() {
  try {
    const saved = parseFloat(localStorage.getItem(VOLUME_KEY));
    return saved >= 0 && saved <= 1 ? saved : 0.5;
  } catch {
    return 0.5;
  }
}

const notify = () => listeners.forEach((fn) => fn({ ...state }));

// El oído percibe el volumen de forma no lineal
const toGain = (volume) => volume * volume;

function ensureContext() {
  if (context) return;
  // Que suene aunque el iPhone esté en silencio (iOS 17+)
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  context = new (window.AudioContext || window.webkitAudioContext)();
  gain = context.createGain();
  gain.gain.value = toGain(state.volume);
  gain.connect(context.destination);
}

function stopSource() {
  source?.stop();
  source?.disconnect();
  source = null;
  loadedId = null;
}

async function load() {
  const { trackId } = state;
  if (loadedId === trackId) return;
  const mine = ++request;
  stopSource();
  try {
    const { file } = tracks.find((t) => t.id === trackId);
    const response = await fetch(`./musica/${file}`);
    if (!response.ok) throw new Error(`No se pudo cargar ${file}`);
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    if (mine !== request) return;
    source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    source.start();
    loadedId = trackId;
  } catch (error) {
    if (mine !== request) return;
    console.error(error);
    state.playing = false;
    notify();
  }
}

/** Debe llamarse desde un toque o clic: si no, el navegador bloquea el sonido. */
export function play() {
  ensureContext();
  state.playing = true;
  context.resume();
  load();
  notify();
}

export function pause() {
  state.playing = false;
  context?.suspend();
  notify();
}

/** Cambia de canción sin reanudar si estaba en pausa. */
export function setTrack(id) {
  state.trackId = id;
  if (state.playing) load();
  notify();
}

export function setVolume(volume) {
  state.volume = volume;
  if (gain) gain.gain.setTargetAtTime(toGain(volume), context.currentTime, 0.02);
  try {
    localStorage.setItem(VOLUME_KEY, String(volume));
  } catch { /* navegación privada: solo no se recuerda */ }
  notify();
}

/** Sonido de globo al reventar. Sigue el volumen y la pausa de la música. */
export function playPop() {
  if (!context || !state.playing) return;
  const length = Math.round(context.sampleRate * 0.09);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp((-i / length) * 9);
  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  noise.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = 900 + Math.random() * 900;
  filter.Q.value = 0.8;
  noise.connect(filter).connect(gain);
  noise.start();
}

export const getState = () => ({ ...state });

export function subscribe(fn) {
  listeners.add(fn);
  fn({ ...state });
}

// Se calla al salir de la pestaña y vuelve al regresar
document.addEventListener('visibilitychange', () => {
  if (!context || !state.playing) return;
  if (document.hidden) context.suspend();
  else context.resume();
});

// Tras una llamada o bloqueo, iPhone puede exigir otro toque para seguir sonando
document.addEventListener('click', () => {
  if (context && state.playing && context.state !== 'running') context.resume();
});

/**
 * Cumpleaños — 19 de diciembre
 * La carta está cifrada en vault.js; se edita en privado/cartas.js
 */
export const birthday = {
  // Mismo instante en todas partes: 00:00 en Perú = 02:00 en Argentina
  opensAt: new Date('2026-12-19T00:00:00-05:00'),

  // Se encienden a medida que avanza el rompecabezas
  secret: ['T', 'E', 'A', 'M', 'O'],

  title: 'Feliz cumpleaños, mi amor',

};

// Para revisar la sorpresa antes de tiempo, solo con "npm run dev": agregar ?ver=cumple
const preview = import.meta.env.DEV && new URLSearchParams(window.location.search).get('ver') === 'cumple';

export const isBirthdayOpen = () => preview || Date.now() >= birthday.opensAt.getTime();

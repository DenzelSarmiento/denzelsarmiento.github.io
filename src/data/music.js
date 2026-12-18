/**
 * Canciones del selector. Para agregar una: poner el archivo (.m4a o .mp3)
 * en public/musica/ y sumar una línea aquí.
 */
export const tracks = [
  { id: 'canon', title: 'Canon en Re', author: 'Pachelbel', file: 'canon.m4a' },
  { id: 'gymnopedie', title: 'Gymnopédie n.º 1', author: 'Satie', file: 'gymnopedie.m4a' },
  { id: 'elisa', title: 'Para Elisa', author: 'Beethoven', file: 'para-elisa.m4a' },
  { id: 'cumple', title: 'Feliz cumpleaños', author: 'Cajita musical', file: 'feliz-cumpleanos.m4a' },
];

export const DEFAULT_TRACK = 'canon';
export const BIRTHDAY_TRACK = 'cumple';

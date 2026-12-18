/**
 * Contenido del baúl. Está cifrado en vault.js y solo existe en memoria
 * después de escribir la contraseña correcta.
 */
import { decrypt } from '../crypto/encrypt.js';
import { vault } from './vault.js';

export let constellations = [];
export let memories = [];
export let birthdayLetter = null;
export let birthdayPhoto = null;
export let photos = null; // { cover, garden }
export let secret = null; // { photo, message }

export const stats = { together: '1 Año' };

/** Devuelve true si la contraseña abre el baúl. */
export async function unlock(password) {
  // Hasta vault.switchAt vale la contraseña previa; después, la definitiva
  const key = await decrypt(Date.now() < vault.switchAt ? vault.previousKey : vault.key, password);
  if (key === null) return false;
  const content = JSON.parse(await decrypt(vault.content, key));
  constellations = content.constellations;
  memories = constellations.flatMap((c) => c.memories);
  birthdayLetter = content.birthdayLetter;
  birthdayPhoto = content.birthdayPhoto;
  photos = content.photos;
  secret = content.secret;
  return true;
}

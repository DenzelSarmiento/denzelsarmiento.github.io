#!/usr/bin/env node
/**
 * Cifra privado/cartas.js y genera src/data/vault.js (PBKDF2 + AES-256-GCM).
 * Fotos (jpg, png o heic): privado/foto-cumple (rompecabezas) y privado/foto-chiquita (juego secreto).
 *   Además foto-portada.jpg y foto-jardin.jpg, que se guardan sin recortar.
 * Uso: npm run cerrar-baul -- CONTRASEÑA [CONTRASEÑA_PREVIA FECHA_DEL_CAMBIO]
 *   Con los dos últimos, la previa vale hasta esa fecha y desde ahí solo vale la primera.
 *   Ejemplo de fecha: 2026-12-18T23:59:00-03:00
 */
import { webcrypto as crypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { constellations, birthdayLetter, secretMessage } from '../privado/cartas.js';

const [password, previousPassword, switchDate] = process.argv.slice(2);
const switchAt = switchDate ? Date.parse(switchDate) : 0;
if (!password || Number.isNaN(switchAt) || Boolean(previousPassword) !== Boolean(switchDate)) {
  console.error('Uso: npm run cerrar-baul -- CONTRASEÑA [CONTRASEÑA_PREVIA FECHA_DEL_CAMBIO]');
  process.exit(1);
}

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// Recorta la foto a 3:4 y la reduce (sips viene con macOS).
// top: de lo que sobra en alto, qué parte se quita de arriba (0 = nada)
async function preparePhoto(name, top) {
  const source = ['jpg', 'jpeg', 'png', 'heic', 'JPG', 'JPEG', 'PNG', 'HEIC']
    .map((ext) => path(`../privado/${name}.${ext}`)).find(existsSync);
  if (!source) throw new Error(`Falta la foto privado/${name}`);
  const dir = await mkdtemp(join(tmpdir(), 'baul-'));
  const output = join(dir, 'foto.jpg');
  const sips = (...args) => execFileSync('sips', args, { encoding: 'utf8' });
  sips('-s', 'format', 'jpeg', '-s', 'formatOptions', '85', source, '--out', output);
  const info = sips('-g', 'pixelWidth', '-g', 'pixelHeight', output);
  const [w, h] = [/pixelWidth: (\d+)/, /pixelHeight: (\d+)/].map((re) => Number(info.match(re)[1]));
  const width = Math.round(Math.min(w, h * 0.75));
  const height = Math.round(width / 0.75);
  sips('-c', String(height), String(width), '--cropOffset', String(Math.max(1, Math.round((h - height) * top))), String(Math.round((w - width) / 2)), output);
  if (width > 900) sips('-z', '1200', '900', output);
  const data = await readFile(output);
  await rm(dir, { recursive: true });
  console.log(`Foto ${name}: ${Math.round(data.length / 1024)} KB`);
  return `data:image/jpeg;base64,${data.toString('base64')}`;
}

const birthdayPhoto = await preparePhoto('foto-cumple', 0);
const secret = { photo: await preparePhoto('foto-chiquita', 0.35), message: secretMessage };
const rawPhoto = async (file) => `data:image/jpeg;base64,${(await readFile(path(`../privado/${file}`))).toString('base64')}`;
const photos = { cover: await rawPhoto('foto-portada.jpg'), garden: await rawPhoto('foto-jardin.jpg') };

const encoder = new TextEncoder();
const b64 = (data) => Buffer.from(data).toString('base64');

// Debe coincidir con src/crypto/encrypt.js
async function encrypt(text, secretKey) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const material = await crypto.subtle.importKey('raw', encoder.encode(secretKey), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt'],
  );
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(text));
  return { ciphertext: b64(ciphertext), salt: b64(salt), iv: b64(iv) };
}

// El contenido se cifra con una llave al azar, y cada contraseña cifra esa llave
const masterKey = b64(crypto.getRandomValues(new Uint8Array(32)));
const vault = {
  switchAt,
  previousKey: previousPassword ? await encrypt(masterKey, previousPassword) : null,
  key: await encrypt(masterKey, password),
  content: await encrypt(JSON.stringify({ constellations, birthdayLetter, birthdayPhoto, secret, photos }), masterKey),
};
const totalMemories = constellations.flatMap((c) => c.memories).length;

await writeFile(new URL('../src/data/vault.js', import.meta.url),
  `// Generado por scripts/cerrar-baul.js — no editar a mano\nexport const vault = ${JSON.stringify(vault, null, 2)};\n`);
console.log(`Baúl cerrado: ${totalMemories} cartas y la de cumpleaños.`);

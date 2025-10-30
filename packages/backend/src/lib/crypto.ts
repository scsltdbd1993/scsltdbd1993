import crypto from 'crypto';
import { env } from '../config/env.js';

const KEY_LENGTH = 32;

function getKey(): Buffer {
  const key = env.ENCRYPTION_KEY;
  if (key === 'dev-mode-not-secure') {
    console.warn('Using development encryption key. Do not use in production.');
  }
  const buffer = Buffer.alloc(KEY_LENGTH);
  Buffer.from(key).copy(buffer);
  return buffer;
}

export function encryptSecret(plaintext: string) {
  const iv = crypto.randomBytes(12);
  const key = getKey();
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptSecret(payload: string) {
  const buffer = Buffer.from(payload, 'base64');
  const iv = buffer.subarray(0, 12);
  const tag = buffer.subarray(12, 28);
  const data = buffer.subarray(28);
  const key = getKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return decrypted.toString('utf8');
}

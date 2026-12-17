import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { scryptSync, randomBytes, timingSafeEqual } from 'crypto';

const key = () => new TextEncoder().encode(process.env.SESSION_SECRET || 'dev-secret-change-me');
export const ADMIN = () => (process.env.ADMIN_USERNAME || 'uncle').toLowerCase();

export const hash = (pw, salt = randomBytes(16).toString('hex')) => ({ salt, h: scryptSync(pw, salt, 32).toString('hex') });
const same = (a, b) => { a = Buffer.from(a); b = Buffer.from(b); return a.length === b.length && timingSafeEqual(a, b); };
export const check = (pw, u) => same(hash(pw, u.salt).h, u.h);
export const adminOk = (pw) => same(hash(pw, 'a').h, hash(process.env.ADMIN_PASSWORD || '', 'a').h) && !!process.env.ADMIN_PASSWORD;

export async function setSession(user) {
  const t = await new SignJWT(user).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(key());
  cookies().set('s', t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 2592000 });
}
export async function session() {
  try { return (await jwtVerify(cookies().get('s')?.value, key())).payload; } catch { return null; }
}

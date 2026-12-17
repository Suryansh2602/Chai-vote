import { NextResponse as R } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '../../../lib/store';
import { ADMIN, hash, check, adminOk, setSession } from '../../../lib/auth';

const err = (error, status) => R.json({ error }, { status });

export async function POST(req) {
  const { action, name = '', password = '', code = '' } = await req.json();
  if (action === 'logout') { cookies().delete('s'); return R.json({ ok: true }); }
  const n = name.trim(), id = n.toLowerCase();
  if (!n || password.length < 4) return err('Enter your name and a password (4+ characters)', 400);

  if (action === 'login') {
    if (id === ADMIN()) {
      if (!adminOk(password)) return err('Wrong name or password', 401);
      await setSession({ id, name: n, role: 'admin' });
      return R.json({ ok: true });
    }
    const u = (await db.hall('users'))[id];
    if (!u || !check(password, u)) return err('Wrong name or password', 401);
    await setSession({ id, name: u.name, role: 'employee' });
    return R.json({ ok: true });
  }
  if (action === 'register') {
    if (process.env.JOIN_CODE && code !== process.env.JOIN_CODE) return err('Wrong office join code', 403);
    if (id === ADMIN() || (await db.hall('users'))[id]) return err('That name is taken', 409);
    await db.hset('users', id, { name: n, ...hash(password) });
    await setSession({ id, name: n, role: 'employee' });
    return R.json({ ok: true });
  }
  return err('Bad request', 400);
}

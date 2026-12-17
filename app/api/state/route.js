import { NextResponse as R } from 'next/server';
import { db } from '../../../lib/store';
import { ADMIN, session } from '../../../lib/auth';

export const dynamic = 'force-dynamic';
export const DEFAULTS = { chaiTime: '21:00', coffeeTime: '23:00' };

async function ctx() {
  const s = await session();
  if (!s) return null;
  const users = await db.hall('users');
  if (s.role !== 'admin' && !users[s.id]) return null; // removed by uncle
  return { s, users };
}

export async function GET() {
  const c = await ctx();
  if (!c) return R.json({ error: 'auth' }, { status: 401 });
  const { s, users } = c;
  const [round, settings, votes] = await Promise.all([db.get('round'), db.get('settings'), db.hall('votes')]);
  const people = [
    { id: ADMIN(), name: 'Uncle' },
    ...Object.entries(users).map(([id, u]) => ({ id, name: u.name })),
  ].map((p) => ({ ...p, chai: votes[p.id]?.chai ?? null, coffee: votes[p.id]?.coffee ?? null }));
  const count = (k) => people.filter((p) => p[k] === true).length;
  return R.json({
    me: { id: s.id, name: s.name, role: s.role },
    round: round || { status: 'closed' },
    settings: { ...DEFAULTS, ...(settings || {}) },
    mine: votes[s.id] || { chai: null, coffee: null },
    totals: { chai: count('chai'), coffee: count('coffee'), people: people.length },
    people: s.role === 'admin' ? people : undefined, // names only for uncle
  });
}

export async function POST(req) {
  const c = await ctx();
  if (!c) return R.json({ error: 'auth' }, { status: 401 });
  const round = await db.get('round');
  if (round?.status !== 'open') return R.json({ error: 'Voting is closed' }, { status: 409 });
  const b = await req.json();
  const old = (await db.hall('votes'))[c.s.id] || {};
  const next = { chai: old.chai ?? null, coffee: old.coffee ?? null };
  for (const k of ['chai', 'coffee']) if (typeof b[k] === 'boolean') next[k] = b[k];
  await db.hset('votes', c.s.id, next);
  return R.json({ ok: true });
}

import { NextResponse as R } from 'next/server';
import { db } from '../../../lib/store';
import { session } from '../../../lib/auth';

const TIME = /^\d{2}:\d{2}$/;

export async function POST(req) {
  const s = await session();
  if (s?.role !== 'admin') return R.json({ error: 'Uncle only' }, { status: 403 });
  const b = await req.json();
  const round = (await db.get('round')) || { status: 'closed' };

  if (b.action === 'start') { // reset everything and open a fresh vote
    await db.del('votes');
    await db.set('round', { status: 'open', startedAt: Date.now() });
  } else if (b.action === 'close') await db.set('round', { ...round, status: 'closed' });
  else if (b.action === 'reopen') await db.set('round', { ...round, status: 'open' });
  else if (b.action === 'settings') {
    const cur = (await db.get('settings')) || {};
    for (const k of ['chaiTime', 'coffeeTime']) if (TIME.test(b[k] || '')) cur[k] = b[k];
    await db.set('settings', cur);
  } else if (b.action === 'remove' && b.id) {
    await db.hdel('users', b.id);
    await db.hdel('votes', b.id);
  } else return R.json({ error: 'Bad request' }, { status: 400 });
  return R.json({ ok: true });
}

'use client';
import { useEffect, useState, useCallback } from 'react';

const api = async (url, body) => {
  const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  return { ok: r.ok, ...(await r.json().catch(() => ({}))) };
};
const fmt = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const DRINKS = [['chai', 'Chai', '🫖', 'chaiTime'], ['coffee', 'Coffee', '☕', 'coffeeTime']];
const card = 'rounded-2xl bg-white p-5 shadow-sm ring-1 ring-bean/10';

export default function Page() {
  const [s, setS] = useState(undefined);
  const load = useCallback(async () => { const r = await api('/api/state'); setS(r.ok ? r : null); }, []);
  useEffect(() => { load(); const i = setInterval(load, 4000); return () => clearInterval(i); }, [load]);
  if (s === undefined) return null;
  return <main className="mx-auto max-w-xl space-y-4 p-4 pb-16">{s ? <App s={s} reload={load} /> : <Auth reload={load} />}</main>;
}

function Auth({ reload }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', password: '', code: '' });
  const [e, setE] = useState('');
  const go = async (ev) => {
    ev.preventDefault();
    const r = await api('/api/auth', { action: mode, ...f });
    r.ok ? reload() : setE(r.error || 'Something went wrong');
  };
  const inp = 'w-full rounded-xl border border-bean/20 bg-cream px-4 py-3 outline-none focus:border-chai';
  return (
    <form onSubmit={go} className={`${card} mt-16 space-y-3`}>
      <h1 className="text-3xl font-bold">Chai or Coffee? ☕</h1>
      <p className="text-bean/70">{mode === 'login' ? 'Log in to tell Uncle what you want.' : 'Join your office with the join code.'}</p>
      <input className={inp} placeholder="Your name" value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} />
      <input className={inp} type="password" placeholder="Password" value={f.password} onChange={(x) => setF({ ...f, password: x.target.value })} />
      {mode === 'register' && <input className={inp} placeholder="Office join code" value={f.code} onChange={(x) => setF({ ...f, code: x.target.value })} />}
      {e && <p className="text-sm text-red-700">{e}</p>}
      <button className="w-full rounded-xl bg-bean py-3 font-semibold text-cream">{mode === 'login' ? 'Log in' : 'Create account'}</button>
      <button type="button" className="w-full text-sm underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setE(''); }}>
        {mode === 'login' ? 'New here? Sign up' : 'Have an account? Log in'}
      </button>
    </form>
  );
}

function App({ s, reload }) {
  const open = s.round.status === 'open';
  const vote = async (k, v) => { await api('/api/state', { [k]: v }); reload(); };
  return (
    <>
      <header className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-2xl font-bold">Hi, {s.me.name} {s.me.role === 'admin' && <span className="ml-1 rounded-full bg-chai px-2 py-0.5 align-middle text-xs text-white">Admin</span>}</h1>
          <p className={`text-sm ${open ? 'text-green-700' : 'text-bean/60'}`}>{open ? '● Voting is open' : '○ Voting is closed'}</p>
        </div>
        <button className="text-sm underline" onClick={async () => { await api('/api/auth', { action: 'logout' }); reload(); }}>Log out</button>
      </header>

      <section className={`${card} space-y-4`}>
        {DRINKS.map(([k, label, icon, tk]) => (
          <div key={k} className="flex items-center justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">{icon} {label}</div>
              <div className="text-sm text-bean/60">at {fmt(s.settings[tk])} · {s.totals[k]} want it</div>
            </div>
            <div className="flex gap-2">
              {[[true, 'Yes'], [false, 'No']].map(([v, t]) => (
                <button key={t} disabled={!open} onClick={() => vote(k, v)}
                  className={`rounded-xl px-5 py-2 font-semibold ring-1 ring-bean/20 disabled:opacity-40 ${s.mine[k] === v ? (v ? 'bg-chai text-white' : 'bg-bean text-cream') : 'bg-cream'}`}>{t}</button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {s.me.role === 'admin' && <Admin s={s} reload={reload} />}
    </>
  );
}

function Admin({ s, reload }) {
  const act = async (b) => { await api('/api/admin', b); reload(); };
  const open = s.round.status === 'open';
  const waiting = s.people.filter((p) => p.chai === null || p.coffee === null);
  return (
    <>
      <section className={`${card} space-y-3`}>
        <h2 className="text-xl font-bold">Uncle’s controls</h2>
        <div className="flex flex-wrap gap-2">
          <button className="rounded-xl bg-chai px-4 py-2 font-semibold text-white" onClick={() => confirm('Reset all votes and ask everyone again?') && act({ action: 'start' })}>🔄 Reset &amp; ask everyone</button>
          <button className="rounded-xl bg-bean px-4 py-2 font-semibold text-cream" onClick={() => act({ action: open ? 'close' : 'reopen' })}>{open ? 'Close voting' : 'Reopen voting'}</button>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {DRINKS.map(([k, label, , tk]) => (
            <label key={k}>{label} time
              <input type="time" defaultValue={s.settings[tk]} onChange={(e) => e.target.value && act({ action: 'settings', [tk]: e.target.value })} className="mt-1 w-full rounded-xl border border-bean/20 bg-cream px-3 py-2" />
            </label>
          ))}
        </div>
      </section>

      <section className={`${card} space-y-4`}>
        <h2 className="text-xl font-bold">What to prepare</h2>
        {DRINKS.map(([k, label, icon, tk]) => {
          const yes = s.people.filter((p) => p[k] === true);
          return (
            <div key={k}>
              <div className="font-semibold">{icon} {label} at {fmt(s.settings[tk])}: <span className="text-chai">{yes.length} cup{yes.length === 1 ? '' : 's'}</span></div>
              <div className="text-sm text-bean/70">{yes.map((p) => p.name).join(', ') || 'Nobody yet'}</div>
            </div>
          );
        })}
        <div className="border-t border-bean/10 pt-3 text-sm"><b>Yet to answer ({waiting.length}):</b> {waiting.map((p) => p.name).join(', ') || 'everyone has voted 🎉'}</div>
      </section>

      <section className={card}>
        <h2 className="mb-2 text-xl font-bold">Everyone</h2>
        <ul className="divide-y divide-bean/10 text-sm">
          {s.people.map((p) => (
            <li key={p.id} className="flex items-center justify-between py-2">
              <span className="font-medium">{p.name}</span>
              <span className="flex items-center gap-3">
                <span>🫖 {p.chai === null ? '–' : p.chai ? '✅' : '❌'}</span>
                <span>☕ {p.coffee === null ? '–' : p.coffee ? '✅' : '❌'}</span>
                {p.name !== 'Uncle' ? <button className="text-xs text-red-700 underline" onClick={() => confirm(`Remove ${p.name}?`) && act({ action: 'remove', id: p.id })}>remove</button> : <span className="w-[42px]" />}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

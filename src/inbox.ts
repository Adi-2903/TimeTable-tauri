// The bell: reminders that have already gone off. The dot means something new.
import './inbox.css';
type Note = { id: number; at: number | string; title: string; body: string };
const w = window as unknown as { __reminderList?: () => Note[] };
const native = '__TAURI_INTERNALS__' in window;
const KEY = 'tt_inbox';
const READ = 'tt_read';

const load = <T>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) || '') as T; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const time = (n: Note) => new Date(n.at).getTime();

// remember what is planned; entries whose time has passed count as delivered
function collect(): Note[] {
  const now = Date.now();
  const past = load<Note[]>(KEY, []).filter((n) => time(n) <= now && time(n) > now - 3 * 86400000);
  const planned = native ? w.__reminderList?.() ?? [] : [];
  const seen = new Set<string>();
  const all = [...past, ...planned].filter((n) => { const k = `${n.title}|${time(n)}`; return !seen.has(k) && seen.add(k); });
  all.sort((a, b) => time(a) - time(b));
  save(KEY, all.slice(0, 40));
  return all.filter((n) => time(n) <= now).reverse().slice(0, 12);
}

const bell = document.getElementById('openNotifSettingsBtn');
const mark = () => bell?.classList.toggle('unread', collect().some((n) => time(n) > load(READ, 0)));

function open() {
  const notes = collect();
  const wrap = document.createElement('div');
  wrap.className = 'inbox-wrap';
  wrap.innerHTML = '<div class="inbox" role="dialog" aria-label="Notifications"><h2>Notifications</h2><ul></ul><p></p><button type="button">Close</button></div>';
  const list = wrap.querySelector('ul')!;
  for (const n of notes) {
    const li = document.createElement('li');
    const title = document.createElement('b');
    const body = document.createElement('span');
    title.textContent = n.title;
    body.textContent = `${n.body} · ${new Date(n.at).toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`;
    li.append(title, body);
    list.appendChild(li);
  }
  wrap.querySelector('p')!.textContent = notes.length ? '' : 'Nothing new. Reminder settings are under the gear icon.';
  wrap.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target === wrap || (e.target as Element).closest('button')) wrap.remove();
  });
  (document.querySelector('.phone-screen') || document.body).appendChild(wrap);
  save(READ, Date.now());
  mark();
}

bell?.setAttribute('aria-label', 'Notifications');
bell?.setAttribute('title', 'Notifications');
bell?.addEventListener('click', (e) => { e.stopImmediatePropagation(); open(); }, true);
setTimeout(mark, 1000);
setInterval(mark, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) mark(); });

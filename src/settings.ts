// Settings tab, plus small comforts: undo, empty state, boot skeleton
import './settings.css';
import { whatsNewButton } from './changelog';
declare const state: { theme: string; tasks: { id: unknown }[] };
declare function saveState(): void;
declare function renderAll(): void;
declare function renderNotifSettings(): void;

// the reminder controls live inside Settings now
const reminders = document.getElementById('notifSettingsBody');

const get = (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };
const root = document.documentElement;
const press = (sel: string) => document.querySelector<HTMLElement>(sel)?.click();

function applyLooks() {
  root.classList.toggle('dim', get('tt_dim') === '1');
  root.classList.toggle('still-life', get('tt_motion') === 'off');
  document.dispatchEvent(new Event('tt-looks'));
  root.classList.toggle('classic', get('tt_classic') === '1');
  root.classList.toggle('art', get('tt_art') !== 'off' && get('tt_classic') !== '1');
}
// switch to AMOLED from 9pm to 6am, once per change of period
function autoNight() {
  if (get('tt_auto') !== '1') return;
  const h = new Date().getHours();
  const night = h >= 21 || h < 6;
  if (get('tt_night') === String(night)) return;
  put('tt_night', String(night));
  if (night) { put('tt_day', state.theme === 'amoled' ? 'frost' : state.theme); state.theme = 'amoled'; }
  else state.theme = get('tt_day') || 'frost';
  saveState(); renderAll();
}

const view = document.getElementById('view-settings')!;
const row = (label: string, note: string, action: string) =>
  `<button type="button" class="set-row" data-act="${action}"><span><b>${label}</b><small>${note}</small></span><i>›</i></button>`;
const toggle = (label: string, note: string, action: string, on: boolean) =>
  `<button type="button" class="set-row" data-act="${action}" aria-pressed="${on}"><span><b>${label}</b><small>${note}</small></span><em class="${on ? 'on' : ''}"></em></button>`;

function draw() {
  const theme = (id: string, name: string) =>
    `<button type="button" data-set-theme="${id}" class="theme-card ${id}${state.theme === id ? ' on' : ''}"><i></i>${name}</button>`;
  view.innerHTML = `
    <div class="set-card app-surface"><label for="setName">Your name</label>
      <input id="setName" maxlength="18" autocomplete="off" placeholder="Adiii"></div>
    <div class="set-card app-surface"><label>Theme</label>
      <div class="themes">${theme('frost', 'Frost')}${theme('paper', 'Paper')}${theme('amoled', 'AMOLED')}</div></div>
    <div class="set-card app-surface list">
      ${toggle('Soft black', 'Dark grey instead of true black', 'dim', get('tt_dim') === '1')}
      ${toggle('Auto night', 'AMOLED from 9 pm to 6 am', 'auto', get('tt_auto') === '1')}
      ${toggle('Background art', 'Soft artwork behind the screens', 'art', get('tt_art') !== 'off')}
      ${toggle('Classic look', 'Plain screens without art or scenes', 'classic', get('tt_classic') === '1')}
      ${toggle('Cat mascot', 'Your cat on the top card', 'cat', get('tt_cat') !== 'off')}
      ${toggle('Cat movement', 'Off keeps the cat as a still picture', 'catMove', get('tt_catMove') !== 'off')}
      ${toggle('Animations', 'Turn off to save more battery', 'motion', get('tt_motion') !== 'off')}
    </div>
    <div class="set-card app-surface list">
      ${row('Subject colours', 'Colour and short code', 'colours')}
      ${row('Line under the date', 'College life, Filmy, Meme and more', 'line')}
    </div>
    <div class="set-card app-surface" id="setReminders"><label>Reminders</label></div>`;
  if (reminders) { view.querySelector('#setReminders')!.appendChild(reminders); renderNotifSettings(); }
  const input = view.querySelector('input')!;
  input.value = get('tt_name');
  input.addEventListener('input', () => {
    put('tt_name', input.value.trim());
    const hello = document.getElementById('headerGreeting');
    if (hello) hello.textContent = `Hey ${input.value.trim() || 'Adiii'}`;
  });
  view.appendChild(whatsNewButton());
}

view.addEventListener('click', (e) => {
  const act = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
  if (!act) return;
  e.stopPropagation();
  if (act === 'dim') put('tt_dim', get('tt_dim') === '1' ? '' : '1');
  if (act === 'motion') put('tt_motion', get('tt_motion') === 'off' ? '' : 'off');
  if (act === 'auto') { put('tt_auto', get('tt_auto') === '1' ? '' : '1'); put('tt_night', ''); autoNight(); }
  if (act === 'art') put('tt_art', get('tt_art') === 'off' ? '' : 'off');
  if (act === 'cat') put('tt_cat', get('tt_cat') === 'off' ? '' : 'off');
  if (act === 'catMove') put('tt_catMove', get('tt_catMove') === 'off' ? '' : 'off');
  if (act === 'classic') put('tt_classic', get('tt_classic') === '1' ? '' : '1');
  if (act === 'colours') press('#openCustomizePickerBtn');
  if (act === 'line') press('.lines-more');
  applyLooks();
  draw();
});

// redraw when the tab opens or the theme changes
document.addEventListener('click', (e) => {
  if ((e.target as Element).closest('[data-nav="settings"], [data-set-theme]')) setTimeout(draw);
});

// delete at once, offer undo for a few seconds
document.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-del-task]');
  if (!button) return;
  const index = state.tasks.findIndex((t) => String(t.id) === button.dataset.delTask);
  const task = state.tasks[index];
  if (!task) return;
  document.querySelector('.undo')?.remove();
  const bar = document.createElement('div');
  bar.className = 'undo';
  bar.innerHTML = '<span>Task deleted</span><button type="button">Undo</button>';
  bar.querySelector('button')!.addEventListener('click', (ev) => {
    ev.stopPropagation();
    state.tasks.splice(index, 0, task);
    saveState(); renderAll(); bar.remove();
  });
  (document.querySelector('.phone-screen') || document.body).appendChild(bar);
  setTimeout(() => bar.remove(), 5000);
}, true);

// friendlier empty task list
const list = document.getElementById('tasksListCard');
function emptyState() {
  if (!list || state.tasks.length || list.querySelector('.empty')) return;
  list.innerHTML = `<div class="empty"><img src="./bg/empty-tasks.webp" alt="" width="160" height="160">
    <b>All clear</b><small>No homework pending. Enjoy it while it lasts.</small><button type="button">Add a task</button></div>`;
  list.querySelector('button')!.addEventListener('click', () => document.querySelector<HTMLInputElement>('#view-tasks input')?.focus());
}
if (list) new MutationObserver(emptyState).observe(list, { childList: true });
emptyState();

applyLooks();
draw();
autoNight();
document.addEventListener('visibilitychange', () => { if (!document.hidden) autoNight(); });
// keep the welcome screen for at least 0.6s, then fade it
const boot = document.getElementById('boot');
setTimeout(() => { boot?.classList.add('gone'); setTimeout(() => boot?.remove(), 300); }, Math.max(0, 600 - performance.now()));

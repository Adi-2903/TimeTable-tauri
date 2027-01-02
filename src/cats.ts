// The cat mascot: one mood for each part of the day. Still picture when resting or animations are off.
import './cats.css';

const get = (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const root = document.documentElement;
const hero = document.getElementById('heroScenarioCard');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
declare const state: { tasks: { id: unknown; done: boolean }[] };

const still = () => calm.matches || document.hidden || get('tt_motion') === 'off' || get('tt_catMove') === 'off' || root.classList.contains('resting');
const src = (mood: string) => `./cats/${mood}${still() ? '-still' : ''}.webp`;

function mood(): string {
  const text = hero?.textContent || '';
  const hour = new Date().getHours();
  const late = hour >= 18 || hour < 6;
  if (/day complete/i.test(text)) return late ? 'night' : 'done';
  if (/weekend/i.test(text)) return late ? 'night' : 'weekend';
  if (/up first/i.test(text)) return 'morning';
  if (/lunch break/i.test(text)) return 'lunch';
  if (/live now|room change/i.test(text)) return /\blab\b/i.test(text) ? 'lab' : 'class';
  return late ? 'night' : 'morning';
}

function refresh() {
  const on = get('tt_cat') !== 'off' && get('tt_classic') !== '1';
  root.classList.toggle('cat', on);
  if (!hero) return;
  let img = hero.querySelector<HTMLImageElement>('img.hero-cat');
  if (!on) { img?.remove(); return; }
  if (!img) {
    img = document.createElement('img');
    img.className = 'hero-cat';
    img.alt = '';
    hero.appendChild(img);
  }
  const next = src(mood());
  if (img.getAttribute('src') !== next) img.setAttribute('src', next);
}

// a two second hop when a task gets ticked
function cheer() {
  if (!root.classList.contains('cat') || document.querySelector('.cat-cheer')) return;
  const img = document.createElement('img');
  img.className = 'cat-cheer';
  img.src = './cats/cheer.webp';
  img.alt = '';
  (document.querySelector('.phone-screen') || document.body).appendChild(img);
  setTimeout(() => img.remove(), 1800);
}

if (hero) new MutationObserver(refresh).observe(hero, { childList: true });
new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', refresh);
document.addEventListener('tt-looks', refresh);
document.addEventListener('click', (e) => {
  const tick = (e.target as Element).closest?.('[data-toggle-task]');
  const id = tick?.getAttribute('data-toggle-task');
  if (!id) return;
  setTimeout(() => {
    // state is the app's own global; cheer only when the task is now done
    const done = state.tasks.some((t: { id: unknown; done: boolean }) => String(t.id) === id && t.done);
    if (done) cheer();
  }, 60);
}, true);
refresh();

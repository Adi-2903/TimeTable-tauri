// Motion: sliding tabs, gliding tab highlight, swipe between days, card-to-sheet opening
const ease = 'cubic-bezier(.22, 1, .36, 1)';
const spring = 'cubic-bezier(.3, 1.25, .45, 1)';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const tabs = ['today', 'week', 'tasks', 'settings'];

const play = (el: Element | null | undefined, frames: Keyframe[], duration = 280, easing = ease) => {
  if (el && !calm.matches) el.animate(frames, { duration, easing });
};
const slide = (el: Element | null, dir: number) =>
  play(el, [{ translate: `${dir * 36}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }]);
const activeDot = () => document.querySelector('.nav-tab .nav-indicator:not(.hidden)');
const activeView = () => document.querySelector('.view-section:not(.hidden)');
const dayButtons = () => Array.from(document.querySelectorAll<HTMLElement>('.mini-day-btn'));
let swiping = false;
// `state` is the page's own global
declare const state: { day: string };
const dayIndex = () => dayButtons().findIndex((b) => b.dataset.day === state.day);

// Runs before the page's own click handler, so it can remember where things were
document.addEventListener('click', (e) => {
  if (swiping) return; // the swipe runs its own animation
  const target = e.target as Element;

  const nav = target.closest<HTMLElement>('[data-nav]');
  if (nav) {
    const from = tabs.findIndex((t) => activeView()?.id === `view-${t}`);
    const to = tabs.indexOf(nav.dataset.nav!);
    const old = activeDot()?.getBoundingClientRect();
    if (from === to || to < 0) return;
    setTimeout(() => {
      slide(activeView(), Math.sign(to - from));
      const dot = activeDot();
      if (dot && old) play(dot, [{ translate: `${old.left - dot.getBoundingClientRect().left}px 0` }, { translate: '0 0' }], 360, spring);
    });
    return;
  }

  const day = target.closest<HTMLElement>('.mini-day-btn');
  if (day) {
    const dir = Math.sign(dayButtons().indexOf(day) - dayIndex());
    if (dir) setTimeout(() => slide(document.getElementById('view-today'), dir));
    return;
  }

  const card = target.closest('[data-open-slot]');
  if (card) {
    const from = card.getBoundingClientRect();
    setTimeout(() => {
      const panel = document.querySelector('#classSheet:not(.hidden) .animate-sheet') as HTMLElement | null;
      if (!panel) return;
      panel.style.animation = 'none';
      const to = panel.getBoundingClientRect();
      play(panel, [
        { transformOrigin: 'top center', transform: `translateY(${from.top - to.top}px) scale(${from.width / to.width}, ${Math.max(0.2, from.height / to.height)})`, opacity: 0.3 },
        { transformOrigin: 'top center', transform: 'none', opacity: 1 }
      ], 380);
    });
  }
}, true);

// Swipe: the screen follows the finger. Today moves between days, then on to Week and Tasks.
const area = document.getElementById('appScrollArea');
const navButton = (t: string) => document.querySelector<HTMLElement>(`.nav-tab[data-nav="${t}"]`);
let x = 0, y = 0, at = 0, dx = 0;
let view: HTMLElement | null = null;
let axis: 'x' | 'y' | '' = '';
let busy = false;

// what a swipe in this direction would press (+1 is forward)
function destination(dir: number): HTMLElement | null {
  const tab = tabs.findIndex((t) => activeView()?.id === `view-${t}`);
  if (tab === 0) {
    const day = dayButtons()[dayIndex() + dir];
    if (day) return day;
  }
  return tabs[tab + dir] ? navButton(tabs[tab + dir]) : null;
}

area?.addEventListener('touchstart', (e) => {
  view = busy ? null : (activeView() as HTMLElement | null);
  x = e.touches[0].clientX; y = e.touches[0].clientY; at = e.timeStamp; dx = 0; axis = '';
}, { passive: true });

area?.addEventListener('touchmove', (e) => {
  if (!view) return;
  dx = e.touches[0].clientX - x;
  const dy = e.touches[0].clientY - y;
  if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
  if (axis !== 'x') return;
  const pull = destination(dx < 0 ? 1 : -1) ? dx : dx * 0.2; // resist at the ends
  view.style.translate = `${pull}px 0`;
  view.style.opacity = String(1 - Math.min(0.4, Math.abs(pull) / 600));
}, { passive: true });

async function release(e: TouchEvent) {
  const el = view;
  view = null;
  if (!el || axis !== 'x') return;
  const dir = dx < 0 ? 1 : -1;
  const flick = Math.abs(dx) / Math.max(1, e.timeStamp - at) > 0.4;
  const next = e.type === 'touchend' && (Math.abs(dx) > 70 || (flick && Math.abs(dx) > 25)) ? destination(dir) : null;
  const from = { translate: el.style.translate || '0px 0', opacity: el.style.opacity || '1' };
  const reset = () => { el.style.translate = ''; el.style.opacity = ''; };
  if (!next) {
    reset();
    play(el, [from, { translate: '0 0', opacity: 1 }], 260, spring);
    return;
  }
  busy = true;
  if (!calm.matches) await el.animate([from, { translate: `${-dir * 45}% 0`, opacity: 0 }], { duration: 130, easing: 'ease-in' }).finished;
  reset();
  swiping = true;
  next.click();
  swiping = false;
  play(activeView(), [{ translate: `${dir * 30}% 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], 280);
  busy = false;
}
area?.addEventListener('touchend', release, { passive: true });
area?.addEventListener('touchcancel', release, { passive: true });

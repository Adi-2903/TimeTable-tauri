// Motion: sliding tabs, gliding tab highlight, swipe between days, card-to-sheet opening
const ease = 'cubic-bezier(.22, 1, .36, 1)';
const spring = 'cubic-bezier(.3, 1.25, .45, 1)';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const tabs = ['today', 'week', 'tasks'];

const play = (el: Element | null | undefined, frames: Keyframe[], duration = 280, easing = ease) => {
  if (el && !calm.matches) el.animate(frames, { duration, easing });
};
const slide = (el: Element | null, dir: number) =>
  play(el, [{ translate: `${dir * 36}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }]);
const activeDot = () => document.querySelector('.nav-tab .nav-indicator:not(.hidden)');
const activeView = () => document.querySelector('.view-section:not(.hidden)');
const dayButtons = () => Array.from(document.querySelectorAll<HTMLElement>('.mini-day-btn'));
// `state` is the page's own global
declare const state: { day: string };
const dayIndex = () => dayButtons().findIndex((b) => b.dataset.day === state.day);

// Runs before the page's own click handler, so it can remember where things were
document.addEventListener('click', (e) => {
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

// Swipe left or right on the Today screen to change day
let x = 0, y = 0;
const area = document.getElementById('appScrollArea');
area?.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
area?.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - x;
  const dy = e.changedTouches[0].clientY - y;
  if (activeView()?.id !== 'view-today' || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  dayButtons()[dayIndex() + (dx < 0 ? 1 : -1)]?.click();
}, { passive: true });

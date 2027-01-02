// The cat stays on the Tasks tab: asleep when the list is empty, and a hop when a task gets ticked there
import './cats.css';

declare const state: { tasks: { id: unknown; done: boolean }[] };

const get = (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const root = document.documentElement;
const look = () => root.classList.toggle('cat-still', get('tt_catMove') === 'off' || get('tt_motion') === 'off');

function cheer() {
  if (root.classList.contains('cat-still') || root.classList.contains('classic') || document.querySelector('.cat-cheer')) return;
  const img = document.createElement('img');
  img.className = 'cat-cheer';
  img.src = './cats/cheer.webp';
  img.alt = '';
  (document.querySelector('.phone-screen') || document.body).appendChild(img);
  setTimeout(() => img.remove(), 1800);
}

document.addEventListener('tt-looks', look);
document.addEventListener('click', (e) => {
  const tick = (e.target as Element).closest?.('#view-tasks [data-toggle-task]');
  const id = tick?.getAttribute('data-toggle-task');
  if (!id) return;
  setTimeout(() => {
    if (state.tasks.some((t) => String(t.id) === id && t.done)) cheer();
  }, 60);
}, true);
look();

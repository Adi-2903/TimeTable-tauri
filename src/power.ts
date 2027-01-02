// Battery saver: animations rest after 20s without a touch, and when the app is hidden
import './power.css';

let timer = 0;
const rest = () => document.documentElement.classList.add('resting');
function wake() {
  document.documentElement.classList.remove('resting');
  clearTimeout(timer);
  timer = window.setTimeout(rest, 20000);
}
['pointerdown', 'touchmove', 'wheel', 'keydown'].forEach((n) => addEventListener(n, wake, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => (document.hidden ? rest() : wake()));
wake();

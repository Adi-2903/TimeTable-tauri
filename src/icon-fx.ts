// Micro-interactions: each icon moves in its own way when tapped
import './icon-fx.css';

const moves: Record<string, Keyframe[]> = {
  bell: [0, 18, -15, 10, -6, 0].map((d) => ({ rotate: `${d}deg` })),
  settings: [{ rotate: '0deg' }, { rotate: '120deg' }],
  'sliders-horizontal': [{ rotate: '0deg' }, { rotate: '180deg' }],
  'calendar-clock': [{ scale: 1 }, { scale: 1.3, rotate: '-10deg' }, { scale: 1 }],
  'calendar-days': [{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 1px' }, { translate: '0 0' }],
  'list-checks': [{ translate: '0 0' }, { translate: '5px 0' }, { translate: '-2px 0' }, { translate: '0 0' }],
};

document.addEventListener('click', (e) => {
  const button = (e.target as Element).closest('button');
  const icon = button?.querySelector('svg.lucide');
  if (!icon) return;
  const name = Object.keys(moves).find((n) => icon.classList.contains(`lucide-${n}`));
  if (name) icon.animate(moves[name], { duration: 450, easing: 'ease-out' });
}, true);

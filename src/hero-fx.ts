// Top card scenes: sunrise before the first class, a steaming bowl at lunch, confetti and stars when the day is done
import './hero-fx.css';

// two styles for each time of day; tap the art to switch
const art: Record<string, [string, string]> = {
  dawn: [
    '<b class="rays"></b><b class="sun"></b>',
    '<svg class="birds" viewBox="0 0 96 60"><path d="M6 30q8-9 14 0 6-9 14 0"/><path class="b2" d="M44 14q7-8 12 0 5-8 12 0"/><path class="b3" d="M56 44q6-7 10 0 4-7 10 0"/></svg>',
  ],
  lunch: [
    '<svg class="bowl" viewBox="0 0 96 84" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path class="steam" d="M34 34c-7-8 7-12 0-22"/><path class="steam two" d="M48 32c-7-8 7-14 0-26"/><path class="steam three" d="M62 34c-7-8 7-12 0-22"/><g class="dish"><path d="M14 44h68c-2 18-16 30-34 30S16 62 14 44Z" fill="#fff" stroke="none"/><path d="M36 78h24"/><path class="spoon" d="M66 44 86 22"/></g></svg>',
    '<svg class="bowl" viewBox="0 0 96 84" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path class="steam" d="M36 32c-7-8 7-12 0-22"/><path class="steam two" d="M52 32c-7-8 7-14 0-26"/><g class="dish"><path d="M22 42h44v16a18 18 0 0 1-18 18h-8a18 18 0 0 1-18-18Z" fill="#fff"/><path d="M66 48h6a9 9 0 0 1 0 18h-8"/></g></svg>',
  ],
  day: [
    '<b class="daysun"></b>',
    '<svg class="kite" viewBox="0 0 96 90"><path class="body" d="M52 6 74 28 52 54 30 28Z"/><path d="M52 6v48M30 28h44"/><path class="tail" d="M52 54c-10 8 8 12-4 20s-2 10-10 14"/></svg>',
  ],
  night: [
    '<b class="moon"></b>',
    '<b class="planet"></b><b class="comet"></b><b class="comet two"></b>',
  ],
};
let picked: Record<string, boolean> = {};
try { picked = JSON.parse(localStorage.getItem('tt_scene') || '{}'); } catch {}

const sceneIsWeekendDay = (scene: string) => scene === 'night' && new Date().getHours() >= 6 && new Date().getHours() < 18;

const hero = document.getElementById('heroScenarioCard');
let celebrated = '';

function decorate() {
  if (!hero || hero.querySelector('.fx')) return;
  const text = hero.textContent || '';
  const scene = /day complete/i.test(text) ? 'done' : /up first/i.test(text) ? 'dawn' : /weekend/i.test(text) ? 'night' : /lunch break/i.test(text) ? 'lunch' : '';
  if (!(sceneIsWeekendDay(scene))) hero.classList.remove('day-off');
  if (!scene) return;
  // weekend and day-done scenes follow the clock: sun by day, moon and stars by night
  const hour = new Date().getHours();
  const sunny = (scene === 'done' || scene === 'night') && hour >= 6 && hour < 18;

  const fx = document.createElement('div');
  fx.className = `fx fx-${scene}`;
    const look = scene === 'lunch' || scene === 'dawn' ? scene : sunny ? 'day' : 'night';
  let html = art[look][picked[look] ? 1 : 0];
  if (look === 'night' && !picked.night) {
    for (let i = 0; i < 10; i++) html += `<i class="star" style="left:${45 + ((i * 37) % 53)}%;top:${6 + ((i * 29) % 55)}%;animation-delay:${(i % 5) * 0.35}s"></i>`;
  }
  const today = new Date().toDateString();
  if (scene === 'done' && celebrated !== today) {
    celebrated = today;
    const colours = ['#F26044', '#FFD23F', '#34D399', '#6492FF', '#A78BFA'];
    for (let i = 0; i < 36; i++) html += `<i class="bit" style="left:${(i * 41) % 100}%;background:${colours[i % 5]};animation-delay:${(i % 9) * 0.11}s"></i>`;
  }
  hero.classList.toggle('day-off', sunny && scene === 'night');
  // a warm daytime sky instead of the night card
  if (sunny && scene === 'night') hero.style.background = 'linear-gradient(135deg, #F97316, #E11D62)';
  fx.innerHTML = html + '<button type="button" class="swap" aria-label="Change animation"></button>';
  fx.querySelector('.swap')!.addEventListener('click', (e) => {
    e.stopPropagation();
    picked[look] = !picked[look];
    try { localStorage.setItem('tt_scene', JSON.stringify(picked)); } catch {}
    fx.remove();
    decorate();
  });
  hero.appendChild(fx);
}

if (hero) new MutationObserver(decorate).observe(hero, { childList: true });
decorate();

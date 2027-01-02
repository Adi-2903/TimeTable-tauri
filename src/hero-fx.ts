// Top card scenes: sunrise before the first class, a steaming bowl at lunch, confetti and stars when the day is done
import './hero-fx.css';

const hero = document.getElementById('heroScenarioCard');
let celebrated = '';

function decorate() {
  if (!hero || hero.querySelector('.fx')) return;
  const text = hero.textContent || '';
  const scene = /day complete/i.test(text) ? 'done' : /up first/i.test(text) ? 'dawn' : /weekend/i.test(text) ? 'night' : /lunch break/i.test(text) ? 'lunch' : '';
  if (!scene) return;

  const fx = document.createElement('div');
  fx.className = `fx fx-${scene}`;
  fx.setAttribute('aria-hidden', 'true');
  let html = scene === 'lunch' ? '<svg class="bowl" viewBox="0 0 96 84" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path class="steam" d="M34 34c-7-8 7-12 0-22"/><path class="steam two" d="M48 32c-7-8 7-14 0-26"/><path class="steam three" d="M62 34c-7-8 7-12 0-22"/><g class="dish"><path d="M14 44h68c-2 18-16 30-34 30S16 62 14 44Z" fill="#fff" stroke="none"/><path d="M36 78h24"/><path class="spoon" d="M66 44 86 22"/></g></svg>' : scene === 'dawn' ? '<b class="rays"></b><b class="sun"></b>' : '<b class="moon"></b>';
  if (scene === 'done' || scene === 'night') {
    for (let i = 0; i < 10; i++) html += `<i class="star" style="left:${45 + ((i * 37) % 53)}%;top:${6 + ((i * 29) % 55)}%;animation-delay:${(i % 5) * 0.35}s"></i>`;
  }
  const today = new Date().toDateString();
  if (scene === 'done' && celebrated !== today) {
    celebrated = today;
    const colours = ['#F26044', '#FFD23F', '#34D399', '#6492FF', '#A78BFA'];
    for (let i = 0; i < 36; i++) html += `<i class="bit" style="left:${(i * 41) % 100}%;background:${colours[i % 5]};animation-delay:${(i % 9) * 0.11}s"></i>`;
  }
  fx.innerHTML = html;
  hero.appendChild(fx);
}

if (hero) new MutationObserver(decorate).observe(hero, { childList: true });
decorate();

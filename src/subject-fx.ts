// A quiet line scene on the live card that matches the subject
import './subject-fx.css';
declare function getSubjectStyle(code: string): { label: string };

const scenes: Record<string, string> = {
  // Cloud Computing: upload and download
  CC: '<path d="M26 40h42a12 12 0 0 0 2-24 18 18 0 0 0-34-2 13 13 0 0 0-10 26Z"/><g class="up"><path d="M37 66V50m-7 7 7-7 7 7"/></g><g class="down"><path d="M59 48v16m-7-7 7 7 7-7"/></g>',
  // Software Engineering: code being typed in an editor
  SE: '<rect x="8" y="6" width="80" height="60" rx="8"/><path d="M8 20h80"/><path class="type" pathLength="100" d="M18 32h30"/><path class="type t2" pathLength="100" d="M28 44h40"/><path class="type t3" pathLength="100" d="M18 56h22"/>',
  // Hardware Programming: a chip with signals on its pins
  HP: '<rect x="30" y="18" width="36" height="36" rx="5"/><rect class="blink" x="41" y="29" width="14" height="14" rx="2"/><path class="flow" d="M38 18V4M48 18V4M58 18V4"/><path class="flow back" d="M38 54v14M48 54v14M58 54v14M30 26H14M30 36H14M30 46H14M66 26h16M66 36h16M66 46h16"/>',
  // Agile: a sprint loop going round
  ASD: '<g class="spin"><path d="M48 12a24 24 0 0 1 24 24"/><path d="m66 31 6 7 6-7"/><path d="M48 60a24 24 0 0 1-24-24"/><path d="m30 41-6-7-6 7"/></g><circle class="blink" cx="48" cy="36" r="6"/>',
  // Human-Computer Interface: a finger tapping a screen
  HCI: '<rect x="24" y="4" width="42" height="64" rx="9"/><path d="M40 11h10"/><circle class="ripple" cx="50" cy="38" r="9"/><path class="tap" d="M50 40v20l5-4 5 10 5-2-5-10h7Z"/>',
  // Minor Project: a prototype cube drawing itself
  MP: '<path class="draw" pathLength="100" d="M48 6 76 22v30L48 68 20 52V22Z"/><path class="draw t2" pathLength="100" d="m20 22 28 16 28-16M48 38v30"/>',
  // Campus to Corporate: graduation cap landing on a briefcase
  'C2C-II': '<rect x="22" y="38" width="52" height="30" rx="6"/><path d="M22 50h52M40 38v-5h16v5"/><g class="float"><path d="M48 4 72 13 48 22 24 13Z"/><path d="M36 18v7c7 5 17 5 24 0v-7M72 13v11"/></g>',
};

const hero = document.getElementById('heroScenarioCard');
function decorate() {
  if (!hero || hero.querySelector('.subject-fx')) return;
  if (!/live now|room change/i.test(hero.textContent || '')) return;
  const title = hero.querySelector('[class*="text-[22px]"]')?.textContent?.split('—')[0].trim().replace(/ Lab$/, '');
  const code = Object.keys(scenes).find((c) => getSubjectStyle(c).label === title);
  if (!code) return;
  hero.insertAdjacentHTML('beforeend', `<svg class="subject-fx" viewBox="0 0 96 72" aria-hidden="true">${scenes[code]}</svg>`);
}
if (hero) new MutationObserver(decorate).observe(hero, { childList: true });
decorate();

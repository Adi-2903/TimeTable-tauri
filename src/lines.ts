// The line under the date: four styles, picked by tapping the line
import './lines.css';
declare const state: { tasks: { done: boolean; subject: string }[] };
declare function getActiveClock(): { day: string; mins: number };
declare function getMySlots(): { day: string; start: string; end: string; room: string; subject: string }[];
declare function getSubjectStyle(s: string): { label: string };
declare function toMins(t: string): number;

type Mode = 'work' | 'spark' | 'meme' | 'college' | 'filmy' | 'off';
const KEY = 'tt_lines';
let saved: { mode: Mode } = { mode: 'college' };
try { saved = { ...saved, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
if (!['work', 'spark', 'meme', 'college', 'filmy', 'off'].includes(saved.mode)) saved.mode = 'college';
let turn = 0;

const spark = [
  "It's God's plan, baby", 'Quietly build. Loudly arrive', 'Same you, one class sharper',
  'Nobody is coming. Good, go', 'Future you is watching', 'Small reps. Big life',
];
const meme = [
  'Jaldi the late. Class bhi, tum bhi', 'Attendance: 6... 7%', 'Code mein crack? Grout bhar denge',
  'Delulu: aaj proxy lag jayegi', 'Waah Shampy waah, time pe aa gaye', 'Just looking like a wow (timetable)',
  'POV: tum last bench pe ho', 'Main character, 75% attendance',
];

const college: Record<string, string[]> = {
  morning: ['subah 7:45 ka lecture aur meri dushmani purani hai.', 'aaj ka target: kisi tarah survive karna.', 'college aana majboori hai, canteen jaana zaroori hai.', 'Monday motivation: bas Friday tak pahunchna hai.', 'life mein clarity nahi, timetable mein 5 classes hain.'],
  class: ['aankhein khuli hain, dimaag abhi loading hai.', 'body class mein hai, soul canteen mein.', 'attendance ke liye aaye the, knowledge bonus mein mil gaya.', 'class mein present, dimaag mein absent.', 'wifi connected, brain disconnected.', 'sirf attendance lagane aaye the, phas gaye lecture mein.', 'lecture chal raha hai, meri battery nahi.', 'sir, ek last doubt tha... (20 minute later)', 'class khatam hone ka intezaar hi asli meditation hai.', 'ek lecture aur, phir ghar. bas yehi jhooth roz bolta hoon.'],
  lab: ['group project: mehnat ek ki, naam sabka.', 'semester ka asli villain toh deadline hai.', 'dimaag mein plans bohot hain, execution pending hai.', 'notes maangne mein jo confidence chahiye, woh exam mein nahi hota.'],
  free: ['free lecture milna bhi kisi achievement se kam nahi.', 'chai is not a drink, it\'s an emotion.', 'break khatam hone ka dukh alag hi hota hai.', 'aaj productive banne aaye the, kal se pakka.'],
  lunch: ['pehle pet-puja, phir kaam-duja.', 'lunch break is my actual motivation.', 'marks temporary hain, canteen memories permanent.'],
  done: ['assignment submit kar diya, ab result se darr lag raha hai.', 'aaj ka attendance, kal ki umeed.', 'kal se pakka padhunga. kal kab aayega, pata nahi.', 'padhai ka mood tha, phir neend aa gayi.'],
  weekend: ['kal se pakka padhunga. kal kab aayega, pata nahi.', 'padhai ka mood tha, phir neend aa gayi.'],
};
const filmy: Record<string, string[]> = {
  morning: ["How's the josh? High, sir!", 'Jaa Simran, jaa.', 'Utha le re baba!'],
  class: ['Tareekh pe tareekh!', 'Utha le re baba!', 'Picture abhi baaki hai, mere dost.', 'Pushpa, I hate tears.', 'Kitne aadmi the?'],
  lab: ['Ek baar jo maine commitment kar di...', 'Don ko pakadna mushkil hi nahi, namumkin hai.', 'Tension lene ka nahi!', 'Uska toh bad luck hi kharab hai.'],
  free: ['Bade bade shehron mein aisi chhoti chhoti baatein hoti rehti hain.', 'No sorry, no thank you.', 'Rishte mein toh hum tumhare baap lagte hain.'],
  lunch: ['Mere paas maa hai.', 'Ek chutki sindoor ki keemat tum kya jaano.', 'All izz well!'],
  done: ['Mogambo khush hua!', 'All izz well!', 'Picture abhi baaki hai, mere dost.'],
  weekend: ['Paisa hi paisa hoga!', 'Mogambo khush hua!', 'Jaa Simran, jaa.'],
};

function moment() {
  const { day, mins } = getActiveClock();
  const today = getMySlots().filter((s) => s.day === day).sort((a, b) => toMins(a.start) - toMins(b.start));
  const now = today.find((s) => mins >= toMins(s.start) && mins < toMins(s.end));
  const next = today.find((s) => toMins(s.start) > mins);
  const started = today.some((s) => toMins(s.start) <= mins);
  const kind = day === 'SAT' || day === 'SUN' ? 'weekend'
    : now ? (toMins(now.end) - toMins(now.start) > 60 ? 'lab' : 'class')
    : !next ? 'done'
    : mins >= 700 && mins < 755 ? 'lunch'
    : started ? 'free' : 'morning';
  return { mins, now, next, kind };
}

function line() {
  const m = moment();
  const pick = (list: string[]) => list[(turn + new Date().getDate()) % list.length];
  if (saved.mode === 'college') return pick(college[m.kind]);
  if (saved.mode === 'filmy') return pick(filmy[m.kind]);
  if (saved.mode === 'meme') return pick(meme);
  if (saved.mode === 'spark') return pick(spark);
  const pending = state.tasks.filter((t) => !t.done).length;
  const tasks = pending ? ` · ${pending} task baaki` : '';
  if (m.next) return `${getSubjectStyle(m.next.subject).label} ${toMins(m.next.start) - m.mins} min mein · ${m.next.room}${tasks}`;
  return (m.now ? 'Aaj ki aakhri class' : 'Aaj ki classes khatam') + tasks;
}

const el = document.getElementById('thoughtText');
function paint() {
  if (!el) return;
  const text = saved.mode === 'off' ? '✦' : line();
  if (el.textContent === text) return;
  el.textContent = text;
  el.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 300, easing: 'ease-out' });
}
if (el) new MutationObserver(paint).observe(el, { childList: true, characterData: true, subtree: true });
paint();

const options: [Mode, string, string][] = [
  ['work', 'Next class', 'Class, room and pending tasks'],
  ['spark', 'Spark', 'Short lines to get you going'],
  ['meme', 'Meme', 'Internet jokes for class life'],
  ['college', 'College life', 'Lecture, canteen and deadline truths'],
  ['filmy', 'Filmy', 'Bollywood dialogues for each moment'],
  ['off', 'Off', 'Keep the screen clean'],
];

function openPicker() {
  const wrap = document.createElement('div');
  wrap.className = 'lines-wrap';
  wrap.innerHTML = `<div class="lines-sheet" role="dialog" aria-label="Choose your line">
    <h2>Your line</h2>
    ${options.map(([id, name, note]) => `<button type="button" data-mode="${id}" class="${saved.mode === id ? 'on' : ''}"><b>${name}</b><span>${note}</span></button>`).join('')}
    <button type="button" data-done class="done">Done</button></div>`;
  wrap.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = e.target as Element;
    const mode = t.closest<HTMLElement>('[data-mode]')?.dataset.mode as Mode | undefined;
    if (mode) {
      saved.mode = mode;
      turn = 0;
      wrap.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.mode === mode));
    }
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {}
    paint();
    if (t === wrap || t.closest('[data-done]')) wrap.remove();
  });
  (document.querySelector('.phone-screen') || document.body).appendChild(wrap);
}

// tap: next line. long press: choose a style
let timer = 0, held = false;
const zone = el?.parentElement;
zone?.addEventListener('pointerdown', () => { held = false; timer = window.setTimeout(() => { held = true; openPicker(); }, 450); });
['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => zone?.addEventListener(n, () => clearTimeout(timer)));
// a visible way into the styles, for anyone who doesn't know about the long press
const more = document.createElement('span');
more.className = 'lines-more';
more.textContent = '▾';
zone?.appendChild(more);
zone?.addEventListener('contextmenu', (e) => e.preventDefault());
zone?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (held) return;
  if (e.target === more) return openPicker();
  if (saved.mode === 'off' || saved.mode === 'work') return openPicker();
  turn++;
  paint();
}, true);

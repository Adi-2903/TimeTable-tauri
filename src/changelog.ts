// "What's new" inside the settings sheet
import './changelog.css';

const log: [string, string, [string, string][]][] = [
  ['2.0', 'Jan 2027', [
    ['New', 'A Settings screen: your name, themes and more'],
    ['New', 'Undo for deleted tasks, and friendlier empty screens'],
    ['New', 'Background art for every theme, and a welcome screen'],
    ['New', 'A little cat on the Tasks tab that cheers when you finish one'],
    ['New', 'Classic look switch, and a notification list on the bell'],
    ['Better', 'Reminder settings now live inside Settings'],
    ['Fixed', 'Short freeze after changing a setting'],
    ['New', 'Lines under the date: College life, Filmy, Meme, Spark'],
    ['New', 'A living animation for every subject and time of day'],
    ['Better', 'AMOLED rebuilt: true black, softer text, crisp edges'],
    ['Better', 'Swipe follows your finger across days and tabs'],
    ['Better', 'Animations rest when you do, to save battery'],
    ['Fixed', 'The date no longer jumps to demo time'],
  ]],
  ['1.1', 'Jan 2027', [
    ['New', 'Class reminders and a night-before digest, with a chime'],
    ['Better', 'Brighter subject colours and a cleaner bottom bar'],
    ['Fixed', 'Class timing, countdown and progress bar'],
  ]],
  ['1.0', 'Dec 2026', [['New', 'First release: Today, Week and Tasks, fully offline']]],
];
const SEEN = 'tt_seen';
const latest = log[0][0];
const seen = () => { try { return localStorage.getItem(SEEN) === latest; } catch { return true; } };

function open(opener: HTMLElement) {
  const wrap = document.createElement('div');
  wrap.className = 'log-wrap';
  wrap.innerHTML = `<div class="log-sheet" role="dialog" aria-label="What's new">
    <header><h2>What's new</h2><button type="button" aria-label="Close">✕</button></header>
    ${log.map(([v, when, items], i) => `<section style="--i:${i}"><h3>v${v}<small>${when}</small></h3>
      <ul>${items.map(([tag, text]) => `<li><em class="tag-${tag.toLowerCase()}">${tag}</em>${text}</li>`).join('')}</ul></section>`).join('')}
  </div>`;
  wrap.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = e.target as Element;
    if (t === wrap || t.closest('header button')) wrap.remove();
  });
  (document.querySelector('.phone-screen') || document.body).appendChild(wrap);
  try { localStorage.setItem(SEEN, latest); } catch {}
  opener.classList.remove('unseen');
}

// the Settings tab places this button
export function whatsNewButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'log-open app-surface' + (seen() ? '' : ' unseen');
  button.innerHTML = `<span>✨ What's new</span><small>v${latest}</small>`;
  button.addEventListener('click', () => open(button));
  return button;
}

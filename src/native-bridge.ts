import './fonts.css';
import './motion';
import './hero-fx';
import './lines';
import './subject-fx';
import './icon-fx';
import './changelog';
import './design.css';
import './power';
import './amoled.css';
import './settings';
import './inbox';
import './cats';
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
  pending,
  cancel,
  Schedule,
  createChannel,
  Importance,
  Visibility,
  registerActionTypes,
  onAction
} from '@tauri-apps/plugin-notification';

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

async function initNativeNotifications() {
  if (!isTauri) return;
  try {
    let granted = await isPermissionGranted();
    if (!granted) {
      granted = (await requestPermission()) === 'granted';
    }
    if (!granted) return;

    // Real reminders: the page builds the list, Android alarms fire them even when the app is closed
    const w = window as any;
    w.__sendNativeTestNotification = (title: string, body: string) =>
      sendNotification({ title, body, channelId: 'homework_alerts' });

    let queue = Promise.resolve();
    // rescheduling dozens of alarms is slow on phones: wait for taps to settle, skip if nothing changed
    let lastPlan = '';
    let later = 0;
    const sync = () => {
      queue = queue.then(async () => {
        const plan = JSON.stringify(w.__reminderList?.() ?? []);
        if (plan === lastPlan) return;
        const old = await pending();
        if (old.length) await cancel(old.map((n) => n.id));
        for (const r of w.__reminderList?.() ?? []) {
          await sendNotification({
            id: r.id,
            title: r.title,
            body: r.body,
            channelId: r.channelId,
            schedule: Schedule.at(new Date(r.at), false, true)
          });
        }
        lastPlan = plan;
      }).catch((e) => console.warn('Reminder sync failed:', e));
    };
    w.__syncReminders = () => { clearTimeout(later); later = window.setTimeout(sync, 1500); };

    // 1. High-priority Before-Class Homework channel with custom gentle_chime.wav
    await createChannel({
      id: 'homework_alerts',
      name: 'Before-Class Homework',
      description: 'Reminders before lectures and labs with Mark Done & Snooze',
      importance: Importance.High,
      visibility: Visibility.Public,
      vibration: true,
      sound: 'gentle_chime'
    });

    // 2. Night-Before Digest channel
    await createChannel({
      id: 'night_digest',
      name: 'Night-Before Digest',
      description: 'Daily summary of tomorrow\'s due tasks and lab prep',
      importance: Importance.Default,
      visibility: Visibility.Public,
      sound: 'gentle_chime'
    });

    w.__syncReminders();

    // 3. Silent Carryover & Free-Window channel (never buzzes)
    await createChannel({
      id: 'quiet_carryover',
      name: 'Quiet Carryover',
      description: 'Silent non-buzzing reminders for unfinished tasks',
      importance: Importance.Low,
      visibility: Visibility.Private,
      vibration: false
    });

    // 4. Register interactive Android notification actions (including inline Quick-Note RemoteInput)
    await registerActionTypes([
      {
        id: 'homework_actions',
        actions: [
          { id: 'mark_done', title: 'Mark Done', foreground: false },
          { id: 'snooze_10', title: 'Snooze 10m', foreground: false }
        ]
      },
      {
        id: 'quick_note_reply',
        actions: [
          {
            id: 'add_quick_note',
            title: 'Quick Note',
            input: true,
            inputButtonTitle: 'Save',
            inputPlaceholder: 'Type homework or lab note...',
            foreground: false
          }
        ]
      }
    ]);

    // 5. Handle user taps & inline RemoteInput replies straight from the Android notification shade
    await onAction((event: any) => {
      const actionId = event?.actionId;
      const inputValue = event?.inputValue;
      if (actionId === 'add_quick_note' && typeof inputValue === 'string' && inputValue.trim()) {
        try {
          const key = 'myweek_6btma_v6';
          const raw = JSON.parse(localStorage.getItem(key) || '{}');
          const tasks = Array.isArray(raw.tasks) ? raw.tasks : [];
          tasks.unshift({
            id: 't_' + Date.now(),
            title: inputValue.trim(),
            subject: 'General',
            deadline: 'Today',
            done: false
          });
          raw.tasks = tasks;
          localStorage.setItem(key, JSON.stringify(raw));
          window.location.reload();
        } catch (_) {}
      }
    });

  } catch (err) {
    console.warn('Native notification bridge init skipped:', err);
  }
}

initNativeNotifications();

// Offline Service Worker + Web Notification fallback when running as iPhone Home Screen PWA
if (!isTauri && typeof window !== 'undefined') {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
  (window as any).__sendNativeTestNotification = async (title: string, body: string) => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') await Notification.requestPermission();
      if (Notification.permission === 'granted') new Notification(title, { body, icon: './app-logo.png' });
    }
  };
}

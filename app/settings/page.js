'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, ChevronRight, LogOut } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { BackButton, Pfp } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import { expiringSoon, notificationsSupported, reminderBody, showNotification } from '@/lib/notify';

const PREFERENCES = ['Vegetarian', 'Vegan', 'Pescatarian', 'Gluten-free', 'Dairy-free', 'Nut-free', 'Halal'];
const DAYS_BEFORE = [1, 2, 3, 5, 7];

export default function Settings() {
  const { user, signIn, signOut, savedRecipes, settings, setPreferences } = useStore();
  const prefs = settings.preferences;

  return (
    <main className="screen with-nav settings">
      <header className="page-head">
        <BackButton />
        <h1>SETTINGS</h1>
      </header>

      <details className="setting account">
        <summary>
          Account Info <Pfp name={user.name} size="md" />
        </summary>
        <div className="setting-body">
          <label className="stack">
            <span>Name</span>
            <input className="field left" value={user.name} onChange={(e) => signIn({ ...user, name: e.target.value })} />
          </label>
          <p className="muted">Account id: {user.accountId}</p>
          <button type="button" className="btn btn-soft" onClick={signOut}>
            <LogOut size={18} /> Sign out and clear data
          </button>
        </div>
      </details>

      <details className="setting">
        <summary>
          Saved Recipe <ChevronRight size={20} />
        </summary>
        <div className="setting-body">
          {savedRecipes.length === 0 ? (
            <p className="muted">Tap Save on a recipe to keep it here.</p>
          ) : (
            <ul className="saved-list">
              {savedRecipes.map((r) => (
                <li key={r.id}>
                  <Link href={`/recipes/${r.id}`}>
                    <span className="thumb sm">{r.emoji}</span> {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>

      <details className="setting">
        <summary>
          Food Preferences <ChevronRight size={20} />
        </summary>
        <div className="setting-body">
          <p className="muted">Recipe ideas will respect these.</p>
          <div className="chips">
            {PREFERENCES.map((p) => (
              <button
                key={p}
                type="button"
                className={`chip${prefs.includes(p) ? ' on' : ''}`}
                onClick={() => setPreferences(prefs.includes(p) ? prefs.filter((x) => x !== p) : [...prefs, p])}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </details>

      <details className="setting" open>
        <summary>
          Notification <ChevronRight size={20} />
        </summary>
        <NotificationSettings />
      </details>

      <details className="setting">
        <summary>
          Prescription <ChevronRight size={20} />
        </summary>
        <div className="setting-body">
          <p className="muted">Tracking medication expiry is coming in a later version.</p>
        </div>
      </details>

      <details className="setting">
        <summary>
          Help &amp; policies <ChevronRight size={20} />
        </summary>
        <div className="setting-body help">
          <p>Your food list is stored only on this device.</p>
          <p>Photos you scan are sent to Mistral AI to read item names and dates. Enako does not keep them.</p>
          <p>Expiry dates marked est. are estimates. Always check the package and trust your senses.</p>
        </div>
      </details>

      <BottomNav />
    </main>
  );
}

function NotificationSettings() {
  const { items, settings, setNotify } = useStore();
  const { toast } = useUI();
  const notify = settings.notify;
  const [permission, setPermission] = useState('default');

  useEffect(() => {
    setPermission(notificationsSupported() ? Notification.permission : 'unsupported');
  }, []);

  async function toggle() {
    if (notify.enabled) return setNotify({ enabled: false });
    if (permission === 'unsupported') return toast('This browser cannot show notifications');
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      setNotify({ enabled: true, lastSent: null });
      toast('Reminders on');
    } else {
      toast('Notifications are blocked in your browser settings');
    }
  }

  async function test() {
    const due = expiringSoon(items, notify.daysBefore);
    const body = due.length ? reminderBody(due) : 'Nothing is expiring soon. Nice work!';
    const sent = await showNotification('Enako reminder', body);
    if (!sent) toast('Turn reminders on first');
  }

  return (
    <div className="setting-body">
      <div className="switch-row">
        <span>
          <Bell size={18} /> Expiry reminders
        </span>
        <button type="button" role="switch" aria-checked={notify.enabled} className={`switch${notify.enabled ? ' on' : ''}`} onClick={toggle}>
          <span />
        </button>
      </div>

      <fieldset className="plain" disabled={!notify.enabled}>
        <h3 className="sheet-label">Remind me when food expires within</h3>
        <div className="chips">
          {DAYS_BEFORE.map((d) => (
            <button key={d} type="button" className={`chip${notify.daysBefore === d ? ' on' : ''}`} onClick={() => setNotify({ daysBefore: d, lastSent: null })}>
              {d} {d === 1 ? 'day' : 'days'}
            </button>
          ))}
        </div>

        <label className="time-row">
          <span className="sheet-label">Daily reminder at</span>
          <input type="time" value={notify.time} onChange={(e) => setNotify({ time: e.target.value || '09:00', lastSent: null })} />
        </label>

        <button type="button" className="btn btn-soft" onClick={test}>
          Send a test notification
        </button>
      </fieldset>
      {permission === 'denied' && <p className="muted">Notifications are blocked. Allow them for this site in your browser settings.</p>}
    </div>
  );
}

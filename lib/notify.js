import { daysUntil, shortDays } from './date';

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function expiringSoon(items, daysBefore) {
  return items
    .filter((i) => !i.used)
    .map((i) => ({ ...i, days: daysUntil(i.expiryDate) }))
    .filter((i) => i.days != null && i.days <= daysBefore)
    .sort((a, b) => a.days - b.days);
}

export function reminderBody(list) {
  const names = list.slice(0, 4).map((i) => `${i.name} (${shortDays(i.days)})`);
  const more = list.length > 4 ? ` +${list.length - 4} more` : '';
  return names.join(', ') + more;
}

// Android Chrome and installed iOS apps only allow notifications through a service worker.
export async function showNotification(title, body) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;
  const reg = await navigator.serviceWorker?.getRegistration();
  if (reg) {
    await reg.showNotification(title, { body, icon: '/icon', tag: 'enako-expiry' });
  } else {
    new Notification(title, { body, icon: '/icon' });
  }
  return true;
}

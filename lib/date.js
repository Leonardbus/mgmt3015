// Dates are stored as local 'YYYY-MM-DD' strings so "today" matches the user's clock.

export function toISO(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO() {
  return toISO(new Date());
}

export function addDays(iso, n) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function isISODate(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function daysUntil(iso) {
  if (!isISODate(iso)) return null;
  return Math.round((parseISO(iso) - parseISO(todayISO())) / 86400000);
}

// high = eat now, mid = this week, low = plenty of time
export function urgency(days) {
  if (days == null) return 'none';
  if (days <= 2) return 'high';
  if (days <= 5) return 'mid';
  return 'low';
}

export function expiryLabel(days) {
  if (days == null) return 'No expiry date';
  if (days < 0) return `Expired ${-days}d ago`;
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return `Expires in ${days} days`;
}

export function shortDays(days) {
  if (days == null) return '';
  if (days < 0) return 'expired';
  if (days === 0) return 'today';
  return `${days}d`;
}

export function formatHeading(iso) {
  return parseISO(iso)
    .toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    .toUpperCase();
}

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check } from 'lucide-react';
import { daysUntil, expiryLabel, shortDays, urgency } from '@/lib/date';

export function BackButton({ fallback = '/home' }) {
  const router = useRouter();
  const back = () => (window.history.length > 1 ? router.back() : router.push(fallback));
  return (
    <button type="button" className="icon-btn back" onClick={back} aria-label="Back">
      <ArrowLeft size={28} />
    </button>
  );
}

export function Pfp({ name, size = 'md', href }) {
  const content = <span className={`pfp pfp-${size}`}>{(name || '?').trim()[0]?.toUpperCase()}</span>;
  return href ? <Link href={href} aria-label="Settings">{content}</Link> : content;
}

export function ExpiryPill({ item, short = false }) {
  if (item.used) return <span className="pill u-used">Used</span>;
  const days = daysUntil(item.expiryDate);
  return <span className={`pill u-${urgency(days)}`}>{short ? shortDays(days) : expiryLabel(days)}</span>;
}

export function ProductTile({ item }) {
  const days = daysUntil(item.expiryDate);
  return (
    <Link href={`/stock/${item.id}`} className={`tile${item.used ? ' is-used' : ''}`}>
      <span className={`tile-img u-${urgency(days)}`}>
        {item.emoji}
        {item.used && (
          <span className="tile-check">
            <Check size={14} strokeWidth={3} />
          </span>
        )}
      </span>
      <span className="tile-name">{item.name}</span>
      <ExpiryPill item={item} short />
    </Link>
  );
}

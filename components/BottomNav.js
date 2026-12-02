'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChefHat, House, Refrigerator, ScanLine, Settings } from 'lucide-react';
import { useUI } from '@/lib/ui';

const LEFT = [
  { href: '/home', label: 'Home', Icon: House },
  { href: '/stock', label: 'Stock', Icon: Refrigerator },
];
const RIGHT = [
  { href: '/recipes', label: 'Recipes', Icon: ChefHat },
  { href: '/settings', label: 'Settings', Icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { openScan } = useUI();

  const tab = ({ href, label, Icon }) => (
    <Link key={href} href={href} className={`nav-tab${pathname.startsWith(href) ? ' active' : ''}`}>
      <Icon size={22} strokeWidth={2} />
      <span>{label}</span>
    </Link>
  );

  return (
    <nav className="bottom-nav" aria-label="Main">
      {LEFT.map(tab)}
      <button type="button" className="scan-fab" onClick={openScan}>
        <ScanLine size={28} strokeWidth={2.2} />
        <span>SCAN</span>
      </button>
      {RIGHT.map(tab)}
    </nav>
  );
}

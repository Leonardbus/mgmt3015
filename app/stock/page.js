'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Search, SlidersHorizontal } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import Sheet from '@/components/Sheet';
import { ExpiryPill } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import { daysUntil, urgency } from '@/lib/date';
import { CATEGORIES } from '@/lib/food';

const SORTS = {
  expiry: { label: 'Expiring soonest', fn: (a, b) => (daysUntil(a.expiryDate) ?? 999) - (daysUntil(b.expiryDate) ?? 999) },
  recent: { label: 'Recently bought', fn: (a, b) => b.purchaseDate.localeCompare(a.purchaseDate) },
  name: { label: 'A to Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

export default function Stock() {
  const { items, toggleUsed, clearUsed } = useStore();
  const { openScan } = useUI();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('expiry');
  const [category, setCategory] = useState('All');
  const [showFilter, setShowFilter] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => category === 'All' || i.category === category)
      .filter((i) => !q || i.name.toLowerCase().includes(q) || (i.note || '').toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [items, query, sort, category]);

  const active = visible.filter((i) => !i.used);
  const used = visible.filter((i) => i.used);
  const filtered = category !== 'All' || sort !== 'expiry';

  return (
    <main className="screen with-nav">
      <h1 className="page-title">ITEMS IN STOCK</h1>

      <div className="toolbar">
        <label className="search">
          <Search size={18} />
          <input type="search" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className={`filter-btn${filtered ? ' on' : ''}`} onClick={() => setShowFilter(true)}>
          Filter <SlidersHorizontal size={18} />
        </button>
      </div>

      {items.length === 0 ? (
        <section className="empty">
          <h2>Your fridge is a blank page</h2>
          <p>Tap SCAN to add what you bought.</p>
          <button type="button" className="btn btn-primary" onClick={openScan}>
            Scan my food
          </button>
        </section>
      ) : (
        <>
          {active.length === 0 && <p className="muted pad">No products match.</p>}
          <ul className="stock-list">
            {active.map((item) => (
              <StockRow key={item.id} item={item} onCheck={() => toggleUsed(item.id)} />
            ))}
          </ul>

          {used.length > 0 && (
            <section className="used-section">
              <div className="used-head">
                <h2 className="eyebrow">CHECKED OFF ({used.length})</h2>
                <button type="button" className="link-btn" onClick={clearUsed}>
                  Clear
                </button>
              </div>
              <ul className="stock-list">
                {used.map((item) => (
                  <StockRow key={item.id} item={item} onCheck={() => toggleUsed(item.id)} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {showFilter && (
        <Sheet title="Filter" onClose={() => setShowFilter(false)}>
          <h3 className="sheet-label">Sort by</h3>
          <div className="chips">
            {Object.entries(SORTS).map(([key, s]) => (
              <button key={key} type="button" className={`chip${sort === key ? ' on' : ''}`} onClick={() => setSort(key)}>
                {s.label}
              </button>
            ))}
          </div>
          <h3 className="sheet-label">Category</h3>
          <div className="chips">
            {['All', ...CATEGORIES].map((c) => (
              <button key={c} type="button" className={`chip${category === c ? ' on' : ''}`} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary btn-block" onClick={() => setShowFilter(false)}>
            Show {visible.length} products
          </button>
        </Sheet>
      )}

      <BottomNav />
    </main>
  );
}

// Swipe left to reveal EDIT (native scroll-snap, no gesture library).
function StockRow({ item, onCheck }) {
  const level = item.used ? 'used' : urgency(daysUntil(item.expiryDate));
  return (
    <li className="swipe">
      <div className="swipe-track">
        <div className={`stock-row${item.used ? ' is-used' : ''}`}>
          <button
            type="button"
            className={`check u-${level}`}
            onClick={onCheck}
            aria-pressed={item.used}
            aria-label={item.used ? `Put ${item.name} back in stock` : `Check off ${item.name}`}
          >
            {item.used && <Check size={18} strokeWidth={3} />}
          </button>
          <Link href={`/stock/${item.id}`} className="stock-main">
            <span className="thumb">{item.emoji}</span>
            <span className="stock-text">
              <b>{item.name}</b>
              <span className="stock-sub">
                <ExpiryPill item={item} />
                <small>
                  {item.category} · Qty {item.qty}
                </small>
              </span>
            </span>
          </Link>
        </div>
        <Link href={`/stock/${item.id}`} className="swipe-edit">
          EDIT
        </Link>
      </div>
    </li>
  );
}

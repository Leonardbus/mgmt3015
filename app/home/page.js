'use client';

import { useMemo } from 'react';
import BottomNav from '@/components/BottomNav';
import { NoteMark } from '@/components/Logo';
import { Pfp, ProductTile } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import { formatHeading } from '@/lib/date';

export default function Home() {
  const { user, items, loadSample } = useStore();
  const { openScan } = useUI();

  const groups = useMemo(() => {
    const byDate = {};
    for (const item of items) (byDate[item.purchaseDate] ||= []).push(item);
    return Object.keys(byDate)
      .sort()
      .reverse()
      .map((date) => ({ date, items: byDate[date] }));
  }, [items]);

  return (
    <main className="screen with-nav">
      <header className="home-head">
        <div>
          <h1 className="display">
            welcome
            <br />
            {user.name.toLowerCase()},
          </h1>
          <p className="lede">here is your recent purchase history</p>
        </div>
        <Pfp name={user.name} size="lg" href="/settings" />
      </header>

      {groups.length === 0 ? (
        <section className="empty">
          <NoteMark size={64} />
          <h2>Nothing tracked yet</h2>
          <p>Scan a receipt or your groceries and we&apos;ll keep an eye on the dates.</p>
          <button type="button" className="btn btn-primary" onClick={openScan}>
            Scan my food
          </button>
          <button type="button" className="link-btn" onClick={loadSample}>
            or load sample items
          </button>
        </section>
      ) : (
        groups.map((g) => (
          <section key={g.date} className="history">
            <h2 className="eyebrow">{formatHeading(g.date)}</h2>
            <div className="hscroll">
              {g.items.map((item) => (
                <ProductTile key={item.id} item={item} />
              ))}
            </div>
          </section>
        ))
      )}

      <BottomNav />
    </main>
  );
}

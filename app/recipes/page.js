'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { NoteMark } from '@/components/Logo';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import { shortDays, urgency } from '@/lib/date';
import { rankAll, stockForPrompt, stockKey } from '@/lib/recipes';

export default function Recipes() {
  const { items, recipes, setRecipes, settings } = useStore();
  const { openScan } = useUI();
  const [tab, setTab] = useState('make');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const stock = useMemo(() => stockForPrompt(items), [items]);
  const key = `${stockKey(items)}#${settings.preferences.join(',')}`;
  const stale = recipes && recipes.key !== key;

  const generate = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: stock, preferences: settings.preferences }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not get recipes.');
      setRecipes({ key, list: data.recipes });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [stock, key, settings.preferences, setRecipes]);

  // First visit: fetch ideas automatically. After that, the user refreshes when stock changes.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || recipes || !stock.length) return;
    started.current = true;
    generate();
  }, [recipes, stock.length, generate]);

  const ranked = useMemo(() => (recipes ? rankAll(recipes.list, items) : []), [recipes, items]);

  const bands =
    tab === 'make'
      ? [
          { title: 'you have most ingredients for these recipes:', tone: 'yellow', list: ranked.filter((r) => r.ratio >= 0.75) },
          { title: 'you have some ingredients for these recipes:', tone: 'green', list: ranked.filter((r) => r.ratio >= 0.4 && r.ratio < 0.75) },
          { title: 'recommended recipes:', tone: 'olive', list: ranked.filter((r) => r.ratio < 0.4) },
        ]
      : [
          { title: 'appetizer/ starter', tone: 'green', list: ranked.filter((r) => r.course === 'appetizer') },
          { title: 'entree', tone: 'yellow', list: ranked.filter((r) => r.course === 'entree') },
          { title: 'dessert', tone: 'olive', list: ranked.filter((r) => r.course === 'dessert') },
        ];
  const shown = bands.filter((b) => b.list.length);

  return (
    <main className="screen with-nav recipes">
      <h1 className="page-title center">RECIPES</h1>

      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'make'} className={`tab${tab === 'make' ? ` on tone-${(recipes && shown[0]?.tone) || 'yellow'}` : ''}`} onClick={() => setTab('make')}>
          WHAT WE CAN MAKE
        </button>
        <button type="button" role="tab" aria-selected={tab === 'meal'} className={`tab${tab === 'meal' ? ` on tone-${(recipes && shown[0]?.tone) || 'green'}` : ''}`} onClick={() => setTab('meal')}>
          MAKE IT A MEAL
        </button>
      </div>

      {!stock.length ? (
        <Status tone={tab === 'make' ? 'yellow' : 'green'}>
          <NoteMark size={56} />
          <h2>No food to cook with yet</h2>
          <p>Add what&apos;s in your fridge and we&apos;ll suggest recipes that use it up before it goes off.</p>
          <button type="button" className="btn btn-primary" onClick={openScan}>
            Scan my food
          </button>
        </Status>
      ) : loading ? (
        <Status tone={tab === 'make' ? 'yellow' : 'green'}>
          <span className="spinner" />
          <h2>Cooking up ideas…</h2>
          <p>Starting with whatever expires first.</p>
        </Status>
      ) : error ? (
        <Status tone={tab === 'make' ? 'yellow' : 'green'}>
          <h2>Recipes didn&apos;t load</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={generate}>
            Try again
          </button>
        </Status>
      ) : recipes ? (
        <>
          {stale && (
            <button type="button" className="stale" onClick={generate}>
              <RefreshCw size={16} /> Your stock changed. Refresh ideas
            </button>
          )}
          {shown.map((b) => (
            <section key={b.title} className={`band tone-${b.tone}`}>
              <h2 className="band-title">{b.title}</h2>
              <div className="hscroll">
                {b.list.map((r) => (
                  <RecipeCard key={r.id} recipe={r} />
                ))}
              </div>
            </section>
          ))}
          {!stale && (
            <button type="button" className="link-btn refresh" onClick={generate}>
              <RefreshCw size={16} /> New ideas
            </button>
          )}
        </>
      ) : null}

      <BottomNav />
    </main>
  );
}

function Status({ tone, children }) {
  return (
    <section className={`band tone-${tone}`}>
      <div className="empty status">{children}</div>
    </section>
  );
}

function RecipeCard({ recipe }) {
  const u = recipe.mostUrgent;
  return (
    <Link href={`/recipes/${recipe.id}`} className="recipe-card">
      <span className="recipe-title">{recipe.title}</span>
      <span className="recipe-img">{recipe.emoji}</span>
      <span className="recipe-meta">
        {u ? (
          <span className={`pill u-${urgency(u.days)}`}>
            {u.name} · {shortDays(u.days)}
          </span>
        ) : (
          <span />
        )}
        <small>
          {recipe.have}/{recipe.ingredients.length}
        </small>
      </span>
    </Link>
  );
}

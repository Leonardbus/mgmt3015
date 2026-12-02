'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Check, Clock, Heart } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { BackButton } from '@/components/ui';
import { useStore } from '@/lib/store';
import { daysUntil, shortDays, urgency } from '@/lib/date';
import { findItem } from '@/lib/food';
import { rankRecipe } from '@/lib/recipes';

const COURSE = { appetizer: 'Starter', entree: 'Entree', dessert: 'Dessert' };

export default function RecipeDetail() {
  const { id } = useParams();
  const { items, recipes, savedRecipes, toggleSaveRecipe } = useStore();
  const raw = recipes?.list.find((r) => r.id === id) || savedRecipes.find((r) => r.id === id);

  if (!raw) {
    return (
      <main className="screen with-nav">
        <header className="band-head">
          <BackButton fallback="/recipes" />
          <h1>RECIPE</h1>
        </header>
        <section className="empty">
          <p>This recipe was replaced by fresh ideas.</p>
          <Link href="/recipes" className="btn btn-primary">
            See recipes
          </Link>
        </section>
        <BottomNav />
      </main>
    );
  }

  const recipe = rankRecipe(raw, items);
  const saved = savedRecipes.some((r) => r.id === raw.id);
  const active = items.filter((i) => !i.used);

  return (
    <main className="screen with-nav recipe-detail">
      <header className="band-head">
        <BackButton fallback="/recipes" />
        <h1>{recipe.title}</h1>
      </header>

      <div className="recipe-hero">{recipe.emoji}</div>

      <div className="recipe-facts">
        {recipe.minutes && (
          <span>
            <Clock size={16} /> {recipe.minutes} min
          </span>
        )}
        <span>{COURSE[recipe.course]}</span>
        <span>
          {recipe.have}/{recipe.ingredients.length} in stock
        </span>
        <button type="button" className={`save-btn${saved ? ' on' : ''}`} onClick={() => toggleSaveRecipe(raw)} aria-pressed={saved}>
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
        </button>
      </div>

      <section className="recipe-section">
        <h2 className="eyebrow">INGREDIENTS</h2>
        <ul className="ingredients">
          {recipe.ingredients.map((ing, i) => {
            const stocked = ing.have ? findItem(active, ing.name) : null;
            const days = stocked ? daysUntil(stocked.expiryDate) : null;
            return (
              <li key={i} className={ing.have ? 'have' : 'need'}>
                <span className="ing-mark">{ing.have ? <Check size={14} strokeWidth={3} /> : null}</span>
                <span className="ing-name">
                  {ing.name}
                  {ing.amount && <small> · {ing.amount}</small>}
                </span>
                {days != null && days <= 5 && <span className={`pill u-${urgency(days)}`}>{shortDays(days)}</span>}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="recipe-section">
        <h2 className="eyebrow">DESCRIPTION:</h2>
        <p className="recipe-desc">{recipe.description}</p>
      </section>

      {recipe.steps.length > 0 && (
        <section className="recipe-section">
          <h2 className="eyebrow">STEPS</h2>
          <ol className="steps">
            {recipe.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </section>
      )}

      <BottomNav />
    </main>
  );
}

import { daysUntil } from './date';
import { findItem } from './food';

// What the API needs to know about the user's stock, most urgent first.
export function stockForPrompt(items) {
  return items
    .filter((i) => !i.used)
    .map((i) => ({ name: i.name, qty: i.qty, daysLeft: daysUntil(i.expiryDate) }))
    .filter((i) => i.daysLeft == null || i.daysLeft >= 0)
    .sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));
}

// Changes whenever the stock does, so we know when cached recipes are stale.
export function stockKey(items) {
  return stockForPrompt(items)
    .map((i) => i.name.toLowerCase())
    .sort()
    .join('|');
}

// Higher score = uses food that expires sooner.
export function rankRecipe(recipe, items) {
  const active = items.filter((i) => !i.used);
  let score = 0;
  let mostUrgent = null;
  for (const name of recipe.usesExpiring) {
    const item = findItem(active, name);
    const days = item ? daysUntil(item.expiryDate) : null;
    if (days == null || days < 0) continue;
    score += 1 / (days + 1);
    if (!mostUrgent || days < mostUrgent.days) mostUrgent = { name: item.name, days };
  }
  const have = recipe.ingredients.filter((i) => i.have).length;
  const ratio = recipe.ingredients.length ? have / recipe.ingredients.length : 0;
  return { ...recipe, score, mostUrgent, have, ratio };
}

export function rankAll(recipes, items) {
  return recipes.map((r) => rankRecipe(r, items)).sort((a, b) => b.score - a.score);
}

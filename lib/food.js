import { addDays, todayISO } from './date';

export const CATEGORIES = ['Produce', 'Dairy', 'Meat & Fish', 'Bakery', 'Pantry', 'Frozen', 'Drinks', 'Other'];

const CATEGORY_EMOJI = {
  Produce: '🥬',
  Dairy: '🧀',
  'Meat & Fish': '🥩',
  Bakery: '🍞',
  Pantry: '🥫',
  Frozen: '🧊',
  Drinks: '🧃',
  Other: '🛒',
};

const KEYWORD_EMOJI = [
  ['milk', '🥛'], ['egg', '🥚'], ['bread', '🍞'], ['cheese', '🧀'], ['yogurt', '🥣'],
  ['butter', '🧈'], ['apple', '🍎'], ['banana', '🍌'], ['berr', '🍓'], ['lemon', '🍋'],
  ['orange', '🍊'], ['grape', '🍇'], ['avocado', '🥑'], ['tomato', '🍅'], ['carrot', '🥕'],
  ['potato', '🥔'], ['onion', '🧅'], ['garlic', '🧄'], ['pepper', '🫑'], ['broccoli', '🥦'],
  ['lettuce', '🥬'], ['spinach', '🥬'], ['mushroom', '🍄'], ['corn', '🌽'], ['cucumber', '🥒'],
  ['chicken', '🍗'], ['beef', '🥩'], ['steak', '🥩'], ['pork', '🥓'], ['bacon', '🥓'],
  ['fish', '🐟'], ['salmon', '🐟'], ['shrimp', '🦐'], ['rice', '🍚'], ['pasta', '🍝'],
  ['juice', '🧃'], ['coffee', '☕'], ['tofu', '🧈'],
];

export function guessEmoji(name = '', category = 'Other') {
  const n = name.toLowerCase();
  const hit = KEYWORD_EMOJI.find(([k]) => n.includes(k));
  return hit ? hit[1] : CATEGORY_EMOJI[category] || '🛒';
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function findItem(items, name) {
  const n = name.toLowerCase().trim();
  return items.find((i) => {
    const m = i.name.toLowerCase();
    return m === n || m.includes(n) || n.includes(m);
  });
}

// Demo data so the app can be shown without scanning anything first.
export function sampleItems() {
  const t = todayISO();
  const rows = [
    ['Whole milk', 'Dairy', 1, 0, 2],
    ['Baby spinach', 'Produce', 1, 0, 1],
    ['Chicken thighs', 'Meat & Fish', 1, 0, 2],
    ['Greek yogurt', 'Dairy', 2, 0, 9],
    ['Strawberries', 'Produce', 1, -3, 1],
    ['Sourdough bread', 'Bakery', 1, -3, 3],
    ['Cheddar cheese', 'Dairy', 1, -3, 20],
    ['Eggs', 'Dairy', 12, -7, 14],
    ['Bananas', 'Produce', 5, -7, 0],
    ['Tomatoes', 'Produce', 4, -7, 4],
  ];
  return rows.map(([name, category, qty, bought, expires]) => ({
    id: uid(),
    name,
    category,
    emoji: guessEmoji(name, category),
    qty,
    purchaseDate: addDays(t, bought),
    expiryDate: addDays(t, expires),
    expiryEstimated: true,
    note: '',
    used: false,
  }));
}

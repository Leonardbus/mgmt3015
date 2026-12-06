import { mistralJSON, errorResponse, ApiError } from '@/lib/mistral';

const COURSES = ['appetizer', 'entree', 'dessert'];

const PROMPT = `You are the cooking assistant in a food-waste app. Suggest recipes that use up the user's food, starting with whatever expires soonest.

Reply with JSON only:
{"recipes":[{"title":"","emoji":"","course":"appetizer|entree|dessert","minutes":0,"description":"","ingredients":[{"name":"","amount":"","have":true}],"steps":[""],"usesExpiring":[""]}]}

Rules:
- Exactly 9 recipes: 3 appetizers, 3 entrees, 3 desserts.
- Build most recipes around the items with the fewest days left.
- usesExpiring: the user's items this recipe uses, copied exactly from their list, most urgent first.
- Vary how much shopping is needed: some recipes should be cookable almost entirely from the user's food, a few may need several extra groceries.
- have: true if the ingredient is in the user's list or is a basic staple (salt, pepper, cooking oil, water, sugar, flour, dried spices). Otherwise false.
- description: one or two appetising sentences. steps: 3 to 7 short steps. minutes: total time.
- emoji: one emoji for the dish.`;

function clean(raw, i) {
  const ingredients = (Array.isArray(raw?.ingredients) ? raw.ingredients : [])
    .map((x) => ({ name: String(x?.name ?? '').trim(), amount: String(x?.amount ?? '').trim(), have: x?.have === true }))
    .filter((x) => x.name);
  return {
    id: `${Date.now().toString(36)}-${i}`,
    title: String(raw?.title ?? '').trim(),
    emoji: typeof raw?.emoji === 'string' ? raw.emoji.slice(0, 8) : '🍽️',
    course: COURSES.includes(raw?.course) ? raw.course : 'entree',
    minutes: parseInt(raw?.minutes, 10) || null,
    description: String(raw?.description ?? '').trim(),
    ingredients,
    steps: (Array.isArray(raw?.steps) ? raw.steps : []).map(String).filter(Boolean),
    usesExpiring: (Array.isArray(raw?.usesExpiring) ? raw.usesExpiring : []).map(String),
  };
}

export async function POST(req) {
  try {
    const { items, preferences } = await req.json();
    if (!Array.isArray(items) || items.length === 0) throw new ApiError(400, 'Add some food first.');

    const stock = items
      .slice(0, 40)
      .map((i) => `- ${i.name} (qty ${i.qty ?? 1}, ${i.daysLeft == null ? 'no expiry date' : `${i.daysLeft} days left`})`)
      .join('\n');
    const prefs = Array.isArray(preferences) && preferences.length ? preferences.join(', ') : 'none';

    const data = await mistralJSON(
      [
        { role: 'system', content: PROMPT },
        { role: 'user', content: `My food, most urgent first:\n${stock}\n\nDietary preferences: ${prefs}` },
      ],
      { models: [process.env.MISTRAL_MODEL || 'mistral-small-latest'], maxTokens: 6000 },
    );

    const recipes = (Array.isArray(data.recipes) ? data.recipes : [])
      .map(clean)
      .filter((r) => r.title && r.ingredients.length);
    return Response.json({ recipes });
  } catch (e) {
    return errorResponse(e);
  }
}

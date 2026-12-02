import { mistralJSON, errorResponse, ApiError } from '@/lib/mistral';
import { CATEGORIES } from '@/lib/food';
import { isISODate, todayISO } from '@/lib/date';

const PROMPT = `You help people track when their food expires.
The photo is a grocery receipt, a food package, or some groceries. List every food or drink item you can identify.
Skip anything that is not food: bags, tax, totals, discounts, household goods.

For each item return:
- name: short, friendly name. Expand receipt abbreviations ("ORG BNNA" -> "Organic bananas").
- category: one of ${CATEGORIES.join(', ')}
- emoji: one emoji for the item
- quantity: whole number, default 1
- expiryDate: YYYY-MM-DD. If a printed expiry, best-before or use-by date is visible, use it. Otherwise estimate from typical home storage shelf life, counting from today.
- expiryEstimated: false only when you read the date off the package

Reply with JSON only: {"items":[...]}. If there is no food, reply {"items":[]}.`;

function clean(raw) {
  const name = String(raw?.name ?? '').trim().slice(0, 60);
  const category = CATEGORIES.includes(raw?.category) ? raw.category : 'Other';
  const qty = Math.min(99, Math.max(1, parseInt(raw?.quantity, 10) || 1));
  return {
    name,
    category,
    emoji: typeof raw?.emoji === 'string' ? raw.emoji.slice(0, 8) : '',
    qty,
    expiryDate: isISODate(raw?.expiryDate) ? raw.expiryDate : null,
    expiryEstimated: raw?.expiryEstimated !== false,
  };
}

export async function POST(req) {
  try {
    const { image, today } = await req.json();
    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      throw new ApiError(400, 'Expected a photo.');
    }
    const date = isISODate(today) ? today : todayISO();

    const data = await mistralJSON([
      { role: 'system', content: PROMPT },
      {
        role: 'user',
        content: [
          { type: 'text', text: `Today is ${date}. What food is in this photo?` },
          { type: 'image_url', image_url: image },
        ],
      },
    ]);

    const items = (Array.isArray(data.items) ? data.items : []).map(clean).filter((i) => i.name);
    return Response.json({ items });
  } catch (e) {
    return errorResponse(e);
  }
}

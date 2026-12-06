import { mistralJSON, errorResponse, ApiError } from '@/lib/mistral';
import { CATEGORIES } from '@/lib/food';
import { isISODate, todayISO } from '@/lib/date';

// Mistral Large 4 is Mistral's strongest vision model; Small is the fallback if Large isn't on the account.
const MODELS = [process.env.MISTRAL_SCAN_MODEL || 'mistral-large-4-0', 'mistral-small-latest'];

const PROMPT = `You help people track when their food expires. You will get one photo: a grocery receipt, a food package, or some groceries.

Find every food or drink item.
- Receipts: read every line item. Expand store abbreviations into plain names ("ORG BNNA" -> "Organic bananas", "GRK YOG 0%" -> "Greek yogurt"). Lines like "2 @ 1.99" or "QTY 3" set the quantity. Weighed items ("0.45 kg") count as quantity 1. If the same item appears on several lines, combine them and add up the quantity.
- Packages: use the printed expiry, best-before or use-by date. If the date is ambiguous (05/06/27), pick the reading that is in the future and closest to today.
- Groceries photo: list each distinct item you can see.
- Skip anything that is not food or drink: bags, deposits, tax, totals, discounts, loyalty points, household and personal-care goods.

For each item return:
- name: short, friendly name
- category: one of ${CATEGORIES.join(', ')}
- emoji: one emoji for the item
- quantity: whole number, default 1
- expiryDate: YYYY-MM-DD. Use a printed date if you can read one. Otherwise estimate from typical home storage (fridge for fresh items, pantry for shelf-stable), counting from today.
- expiryEstimated: false only when you read the date off the package

Reply with JSON only: {"items":[...]}. If there is no food, reply {"items":[]}.`;

function clean(raw, today) {
  const name = String(raw?.name ?? '').trim().slice(0, 60);
  const category = CATEGORIES.includes(raw?.category) ? raw.category : 'Other';
  const qty = Math.min(99, Math.max(1, parseInt(raw?.quantity, 10) || 1));
  const expiryEstimated = raw?.expiryEstimated !== false;
  let expiryDate = isISODate(raw?.expiryDate) ? raw.expiryDate : null;
  // A guessed date in the past is a bad guess, not an expired item; let the app pick a default.
  if (expiryEstimated && expiryDate && expiryDate < today) expiryDate = null;
  return {
    name,
    category,
    emoji: typeof raw?.emoji === 'string' ? raw.emoji.slice(0, 8) : '',
    qty,
    expiryDate,
    expiryEstimated,
  };
}

export async function POST(req) {
  try {
    const { image, today } = await req.json();
    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      throw new ApiError(400, 'Expected a photo.');
    }
    const date = isISODate(today) ? today : todayISO();

    const data = await mistralJSON(
      [
        { role: 'system', content: PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: `Today is ${date}. What food is in this photo?` },
            { type: 'image_url', image_url: image },
          ],
        },
      ],
      { models: MODELS, maxTokens: 4000, temperature: 0 },
    );

    const items = (Array.isArray(data.items) ? data.items : []).map((i) => clean(i, date)).filter((i) => i.name);
    return Response.json({ items });
  } catch (e) {
    return errorResponse(e);
  }
}

# Enako — Eat Fresh. Waste Less.

MVP food expiry tracker. Mobile-first web app built from the Figma wireframes and the Enako brand guide.

## Run it

```bash
npm install
cp .env.example .env.local   # then paste your Mistral key into .env.local
npm run dev
```

Open http://localhost:3000. Use your browser's phone view, or open it on your phone (see below).

Get a Mistral API key at https://console.mistral.ai/api-keys. Without a key, everything works except scanning and recipes. You can still type items in, or tap **load sample items** on the home screen.

## Screens (from the wireframes)

| Wireframe | Route | What it does |
| --- | --- | --- |
| Sign in | `/` | Local sign-in (no real auth yet) |
| Home / purchase history | `/home` | Items grouped by purchase date, with expiry badges |
| Items in stock (+ swipe to edit) | `/stock` | Search, filter/sort, tap the circle to check items off, swipe left for EDIT |
| Edit item | `/stock/[id]` | Name, category, dates, note, quantity, mark used, delete |
| Recipes: What we can make / Make it a meal | `/recipes` | AI recipes ranked by what expires first |
| Recipe | `/recipes/[id]` | Ingredients (in stock / need), description, steps, save |
| Settings | `/settings` | Account, saved recipes, food preferences, **notification settings**, help |

The **SCAN** button opens the add-food sheet. From there you can take a photo of a receipt, a package date, or your groceries, or type items in. Mistral reads the photo and returns item names and expiry dates. If no date is printed, it estimates one, marked *est.*. You review the list before anything is saved.

## How it works

- **Mistral AI**: `app/api/scan` (photo to items, vision model) and `app/api/recipes` (stock to 9 recipes). The key stays on the server. Change the model with `MISTRAL_MODEL` (default `mistral-small-latest`).
- **Data**: saved in the browser's localStorage (`lib/store.js`). Each device has its own data, and signing out clears it.
- **Reminders**: set in Settings → Notification (on/off, how many days before expiry, time of day). The app checks once a day after that time and sends a notification listing what's expiring.

## MVP limits

- Reminders only fire while the app is open, or after it's reopened. Background push needs a server and is the natural next step.
- Notifications need HTTPS or localhost. To test on a phone, deploy it (for example to Vercel, adding `MISTRAL_API_KEY` as an environment variable). On iPhone, first use Share → Add to Home Screen.
- Sign-in is cosmetic. There are no accounts and no syncing between devices.
- "Prescription" in Settings is a placeholder.

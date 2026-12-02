'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { BackButton, ExpiryPill } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import { CATEGORIES } from '@/lib/food';

export default function EditItem() {
  const { id } = useParams();
  const { items } = useStore();
  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <main className="screen">
        <header className="band-head">
          <BackButton fallback="/stock" />
          <h1>EDIT ITEM</h1>
        </header>
        <section className="empty">
          <p>This item is no longer in your stock.</p>
          <Link href="/stock" className="btn btn-primary">
            Back to stock
          </Link>
        </section>
      </main>
    );
  }
  return <EditForm item={item} />;
}

function EditForm({ item }) {
  const router = useRouter();
  const { updateItem, removeItem, toggleUsed } = useStore();
  const { toast } = useUI();
  const [draft, setDraft] = useState(item);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const leave = () => (window.history.length > 1 ? router.back() : router.push('/stock'));

  function done() {
    updateItem(item.id, { ...draft, name: draft.name.trim() || item.name });
    toast('Saved');
    leave();
  }

  function remove() {
    removeItem(item.id);
    toast(`Removed ${item.name}`);
    leave();
  }

  return (
    <main className="screen edit">
      <header className="band-head">
        <BackButton fallback="/stock" />
        <h1>EDIT ITEM</h1>
      </header>

      <div className="edit-hero">
        <span className="thumb xl">{draft.emoji}</span>
        <ExpiryPill item={draft} />
      </div>

      <div className="edit-body">
        <input className="edit-name" value={draft.name} aria-label="Product name" onChange={(e) => set({ name: e.target.value })} />
        <select className="edit-secondary" value={draft.category} aria-label="Category" onChange={(e) => set({ category: e.target.value })}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <div className="edit-dates">
          <label>
            <span>Purchased</span>
            <input type="date" value={draft.purchaseDate} onChange={(e) => set({ purchaseDate: e.target.value })} />
          </label>
          <label>
            <span>Expires{draft.expiryEstimated && <em className="est">est.</em>}</span>
            <input type="date" value={draft.expiryDate || ''} onChange={(e) => set({ expiryDate: e.target.value, expiryEstimated: false })} />
          </label>
        </div>

        <input className="edit-note" placeholder="Note (e.g. opened, in freezer)" value={draft.note} onChange={(e) => set({ note: e.target.value })} />

        <div className="qty">
          <span>Qty:</span>
          <button type="button" className="icon-btn round" aria-label="Less" onClick={() => set({ qty: Math.max(1, draft.qty - 1) })}>
            <Minus size={20} />
          </button>
          <b>{draft.qty}</b>
          <button type="button" className="icon-btn round" aria-label="More" onClick={() => set({ qty: draft.qty + 1 })}>
            <Plus size={20} />
          </button>
        </div>

        <div className="edit-actions">
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              toggleUsed(item.id);
              set({ used: !draft.used });
            }}
          >
            {draft.used ? 'Put back in stock' : 'Mark as used'}
          </button>
          <button type="button" className="btn btn-yellow done-btn" onClick={done}>
            DONE
          </button>
        </div>

        <button type="button" className="link-btn danger" onClick={remove}>
          <Trash2 size={16} /> Delete item
        </button>
      </div>
    </main>
  );
}

'use client';

import { useRef, useState } from 'react';
import { Camera, PencilLine, Plus, X } from 'lucide-react';
import Sheet from './Sheet';
import { useUI } from '@/lib/ui';
import { useStore } from '@/lib/store';
import { addDays, todayISO } from '@/lib/date';
import { guessEmoji, uid } from '@/lib/food';

// Phone photos are huge; 2048px on the long side keeps receipt text readable at a sane upload size.
async function downscale(file, max = 2048) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This browser can't open that photo format. Try a JPG or PNG, or take the photo from inside the app.");
  }
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.9);
}

function blankRow() {
  return { key: uid(), name: '', category: 'Other', emoji: '', qty: 1, expiryDate: addDays(todayISO(), 7), expiryEstimated: false };
}

export default function ScanSheet({ onClose }) {
  const { addItems } = useStore();
  const { toast } = useUI();
  const fileRef = useRef(null);
  const [stage, setStage] = useState('choose'); // choose | scanning | review | error
  const [preview, setPreview] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStage('scanning');
    try {
      const image = await downscale(file);
      setPreview(image);
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, today: todayISO() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scan failed.');
      if (!data.items.length) throw new Error("We couldn't spot any food in that photo. Try a closer shot, or type it in.");
      setRows(data.items.map((i) => ({ ...i, key: uid(), expiryDate: i.expiryDate || addDays(todayISO(), 7) })));
      setStage('review');
    } catch (err) {
      setError(err.message);
      setStage('error');
    }
  }

  const editRow = (key, patch) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const removeRow = (key) => setRows((rs) => rs.filter((r) => r.key !== key));
  const typeItIn = () => {
    setRows([blankRow()]);
    setStage('review');
  };

  const ready = rows.filter((r) => r.name.trim());

  function save() {
    addItems(ready.map(({ key, ...r }) => ({ ...r, name: r.name.trim(), purchaseDate: todayISO() })));
    toast(`Added ${ready.length} item${ready.length === 1 ? '' : 's'} to your stock`);
    onClose();
  }

  const title = { choose: 'Add food', scanning: 'Scanning…', review: 'Check your items', error: 'Scan failed' }[stage];

  return (
    <Sheet title={title} onClose={onClose}>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />

      {stage === 'choose' && (
        <div className="scan-choices">
          <button type="button" className="scan-choice primary" onClick={() => fileRef.current.click()}>
            <Camera size={28} />
            <b>Scan a receipt or food</b>
            <small>Snap a receipt, a package date, or your groceries</small>
          </button>
          <button type="button" className="scan-choice" onClick={typeItIn}>
            <PencilLine size={24} />
            <b>Type it in</b>
            <small>Add items by hand</small>
          </button>
        </div>
      )}

      {stage === 'scanning' && (
        <div className="scanning">
          <div className="scan-preview">
            {preview && <img src={preview} alt="" />}
            <span className="scan-line" />
          </div>
          <p>Reading your photo…</p>
        </div>
      )}

      {stage === 'error' && (
        <div className="scan-error">
          <p>{error}</p>
          <div className="row-gap">
            <button type="button" className="btn btn-primary" onClick={() => fileRef.current.click()}>
              Try another photo
            </button>
            <button type="button" className="btn btn-soft" onClick={typeItIn}>
              Type it in
            </button>
          </div>
        </div>
      )}

      {stage === 'review' && (
        <>
          <p className="sheet-hint">Fix anything that looks off. Dates marked est. are Mistral&apos;s best guess.</p>
          <ul className="review-list">
            {rows.map((r) => (
              <li key={r.key} className="review-row">
                <span className="thumb sm">{r.emoji || guessEmoji(r.name, r.category)}</span>
                <div className="review-fields">
                  <input
                    className="input-plain"
                    value={r.name}
                    placeholder="Item name"
                    aria-label="Item name"
                    autoFocus={!r.name}
                    onChange={(e) => editRow(r.key, { name: e.target.value })}
                  />
                  <label className="review-date">
                    <span>Expires</span>
                    <input
                      type="date"
                      value={r.expiryDate}
                      onChange={(e) => editRow(r.key, { expiryDate: e.target.value, expiryEstimated: false })}
                    />
                    {r.expiryEstimated && <em className="est">est.</em>}
                  </label>
                </div>
                <input
                  className="qty-input"
                  type="number"
                  min="1"
                  value={r.qty}
                  aria-label="Quantity"
                  onChange={(e) => editRow(r.key, { qty: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                />
                <button type="button" className="icon-btn" onClick={() => removeRow(r.key)} aria-label={`Remove ${r.name || 'item'}`}>
                  <X size={18} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="link-btn" onClick={() => setRows((rs) => [...rs, blankRow()])}>
            <Plus size={18} /> Add another item
          </button>
          <button type="button" className="btn btn-primary btn-block" disabled={!ready.length} onClick={save}>
            Add {ready.length || ''} to stock
          </button>
        </>
      )}
    </Sheet>
  );
}

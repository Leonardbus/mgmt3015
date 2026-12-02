'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { guessEmoji, sampleItems, uid } from './food';

const STORAGE_KEY = 'enako:v1';

const INITIAL = {
  user: null,
  items: [],
  settings: {
    notify: { enabled: false, daysBefore: 2, time: '09:00', lastSent: null },
    preferences: [],
  },
  recipes: null, // { key, list }
  savedRecipes: [],
};

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        setState({
          ...INITIAL,
          ...saved,
          settings: { ...INITIAL.settings, ...saved.settings, notify: { ...INITIAL.settings.notify, ...saved.settings?.notify } },
        });
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const update = useCallback((fn) => setState((s) => ({ ...s, ...fn(s) })), []);

  const actions = useMemo(
    () => ({
      signIn: (user) => update(() => ({ user })),
      signOut: () => setState(INITIAL),
      addItems: (list) =>
        update((s) => ({
          items: [
            ...list.map((i) => ({
              id: uid(),
              note: '',
              used: false,
              ...i,
              emoji: i.emoji || guessEmoji(i.name, i.category),
            })),
            ...s.items,
          ],
        })),
      updateItem: (id, patch) => update((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
      removeItem: (id) => update((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      toggleUsed: (id) => update((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, used: !i.used } : i)) })),
      clearUsed: () => update((s) => ({ items: s.items.filter((i) => !i.used) })),
      loadSample: () => update((s) => ({ items: [...sampleItems(), ...s.items] })),
      setNotify: (patch) => update((s) => ({ settings: { ...s.settings, notify: { ...s.settings.notify, ...patch } } })),
      setPreferences: (preferences) => update((s) => ({ settings: { ...s.settings, preferences } })),
      setRecipes: (recipes) => update(() => ({ recipes })),
      toggleSaveRecipe: (recipe) =>
        update((s) => ({
          savedRecipes: s.savedRecipes.some((r) => r.id === recipe.id)
            ? s.savedRecipes.filter((r) => r.id !== recipe.id)
            : [recipe, ...s.savedRecipes],
        })),
    }),
    [update],
  );

  const value = useMemo(() => ({ ...state, ...actions, ready }), [state, actions, ready]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}

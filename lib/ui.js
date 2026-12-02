'use client';

import { createContext, useContext } from 'react';

// App-wide UI helpers: open the scan sheet, show a toast.
export const UIContext = createContext(null);

export function useUI() {
  return useContext(UIContext);
}

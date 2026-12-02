'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { StoreProvider, useStore } from '@/lib/store';
import { expiringSoon, reminderBody, showNotification } from '@/lib/notify';
import { todayISO } from '@/lib/date';
import { UIContext } from '@/lib/ui';
import ScanSheet from './ScanSheet';
import Logo from './Logo';

export default function AppShell({ children }) {
  return (
    <StoreProvider>
      <Shell>{children}</Shell>
    </StoreProvider>
  );
}

function Shell({ children }) {
  const { ready, user, items, settings, setNotify } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [scanOpen, setScanOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((m) => (m === msg ? null : m)), 2600);
  }, []);

  // Only the sign-in page is public.
  const isPublic = pathname === '/';
  useEffect(() => {
    if (!ready) return;
    if (!user && !isPublic) router.replace('/');
    if (user && isPublic) router.replace('/home');
  }, [ready, user, isPublic, router]);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);

  // Daily expiry reminder: fires once a day, at or after the chosen time, while the app is open.
  const notify = settings.notify;
  useEffect(() => {
    if (!ready || !notify.enabled) return;
    const check = () => {
      const today = todayISO();
      if (notify.lastSent === today) return;
      const [h, m] = notify.time.split(':').map(Number);
      const now = new Date();
      if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
      const due = expiringSoon(items, notify.daysBefore);
      if (!due.length) return;
      const title = due.length === 1 ? '1 item is expiring soon' : `${due.length} items are expiring soon`;
      showNotification(title, reminderBody(due)).then((sent) => sent && setNotify({ lastSent: today }));
    };
    check();
    const timer = setInterval(check, 60_000);
    return () => clearInterval(timer);
  }, [ready, items, notify, setNotify]);

  const blocked = !ready || (!user && !isPublic) || (user && isPublic);

  return (
    <UIContext.Provider value={{ openScan: () => setScanOpen(true), toast }}>
      <div className="app">
        {blocked ? (
          <div className="splash">
            <Logo size={56} />
          </div>
        ) : (
          children
        )}
        {scanOpen && <ScanSheet onClose={() => setScanOpen(false)} />}
        {toastMsg && (
          <div className="toast" role="status">
            {toastMsg}
          </div>
        )}
      </div>
    </UIContext.Provider>
  );
}

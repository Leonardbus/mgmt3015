'use client';

import { useState } from 'react';
import { User } from 'lucide-react';
import Logo from '@/components/Logo';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';

// "leonard.bus@mail.com" -> "Leonard"
function displayName(accountId) {
  const first = accountId.trim().split('@')[0].split(/[._\-\s]+/)[0];
  return first ? first[0].toUpperCase() + first.slice(1) : '';
}

export default function SignIn() {
  const { signIn } = useStore();
  const { toast } = useUI();
  const [accountId, setAccountId] = useState('');
  const [password, setPassword] = useState('');
  const name = displayName(accountId);

  function submit(e) {
    e.preventDefault();
    if (!name) return toast('Enter your account id to continue');
    signIn({ name, accountId: accountId.trim() });
  }

  return (
    <main className="screen signin">
      <Logo size={30} wordmark />
      <span className="pfp pfp-xl">{name ? name[0] : <User size={56} />}</span>
      <h1 className="signin-name">{name || 'Your Name'}</h1>

      <form className="signin-form" onSubmit={submit}>
        <input
          className="field"
          placeholder="account id"
          autoComplete="username"
          autoCapitalize="none"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
        />
        <input
          className="field"
          type="password"
          placeholder="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="btn btn-primary btn-block" type="submit">
          Sign in
        </button>
        <div className="signin-alt">
          <button type="button" className="btn btn-soft" onClick={() => toast('Phone sign-in is coming soon')}>
            sign in w/ phone
          </button>
          <button type="button" className="btn btn-soft" onClick={() => signIn({ name: 'Guest', accountId: 'guest' })}>
            other methods
          </button>
        </div>
      </form>

      <button type="button" className="link-btn signin-help" onClick={() => toast('This MVP keeps your data on this device only')}>
        need help?
      </button>
    </main>
  );
}

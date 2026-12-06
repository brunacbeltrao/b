// Session handling for the single-user app. The server keeps the session in an HttpOnly cookie;
// the browser only remembers that it has logged in before, so the app can open offline.
import { initCloudSync, migrateLegacyPassword, setSyncAuthenticated, disconnect } from '../sync/cloudSync';

const SEEN_KEY = 'bruna_os_authed';
// Demo mode: anyone can browse the app with the example data; the server's data stays behind the login
const DEMO_KEY = 'bruna_os_demo';

export type BootResult = 'app' | 'login';
export type LoginResult = 'ok' | 'invalid' | 'throttled' | 'offline';

function remember(value: boolean) {
  try {
    if (value) localStorage.setItem(SEEN_KEY, '1');
    else localStorage.removeItem(SEEN_KEY);
  } catch {
    // private mode: the app simply asks to log in again
  }
}

function seenBefore(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function demoRequested(): boolean {
  try {
    if (new URLSearchParams(window.location.search).has('demo')) return true;
    return sessionStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}

export function isDemo(): boolean {
  try {
    return sessionStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}

/** Opens the app with the example data stored only in this browser. Nothing is read from or sent to the server. */
export function enterDemo() {
  try {
    sessionStorage.setItem(DEMO_KEY, '1');
  } catch {
    // private mode: demo still works for this page load
  }
  setSyncAuthenticated(false);
}

export function leaveDemo() {
  try {
    sessionStorage.removeItem(DEMO_KEY);
  } catch {
    // nothing to clear
  }
  const url = new URL(window.location.href);
  url.searchParams.delete('demo');
  window.location.replace(url.pathname + url.search + url.hash);
}

async function fetchSession(): Promise<{ configured: boolean; authenticated: boolean } | null> {
  try {
    const res = await fetch('/api/auth/me', { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** Decides whether to show the app or the login screen, syncing the cloud copy first. */
export async function boot(): Promise<BootResult> {
  await migrateLegacyPassword();
  const session = await fetchSession();
  if (!session) {
    // Offline: let a device that has logged in before use its local copy
    setSyncAuthenticated(false);
    await initCloudSync();
    return seenBefore() ? 'app' : 'login';
  }
  if (!session.configured) {
    setSyncAuthenticated(false);
    await initCloudSync();
    return 'app';
  }
  if (!session.authenticated) {
    remember(false);
    if (demoRequested()) {
      enterDemo();
      return 'app';
    }
    return 'login';
  }
  remember(true);
  setSyncAuthenticated(true);
  await initCloudSync();
  return 'app';
}

export async function login(password: string): Promise<LoginResult> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.status === 429) return 'throttled';
    if (!res.ok) return 'invalid';
  } catch {
    return 'offline';
  }
  remember(true);
  setSyncAuthenticated(true);
  await initCloudSync();
  return 'ok';
}

export async function logout(): Promise<void> {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // the cookie expires on its own; local state is cleared below either way
  }
  remember(false);
  disconnect();
  window.location.reload();
}

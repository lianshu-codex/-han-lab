'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const dark = mounted && resolvedTheme === 'dark';
  const label = dark ? '切换至日间模式' : '切换至夜间模式';

  return (
    <button
      className="theme-button"
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={dark}
      disabled={!mounted}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      <span aria-hidden="true">{dark ? '☀' : '◐'}</span>
    </button>
  );
}

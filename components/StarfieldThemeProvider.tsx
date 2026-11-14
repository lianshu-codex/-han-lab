'use client';
import { ThemeProvider } from 'next-themes';
export function StarfieldThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="han-lab-theme" disableTransitionOnChange>{children}</ThemeProvider>;
}

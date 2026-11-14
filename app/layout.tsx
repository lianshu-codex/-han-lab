import type { Metadata } from 'next';
import './globals.css';
import './starfield-layer.css';
import './title-effects.css';
import './portfolio.css';
import './portfolio-navigation.css';
import './section-pages.css';
import './theme.css';
import './lab-content.css';
import './lab-design.css';
import './work-showcase.css';
import './ceiling-showcase.css';
import './brand-animation.css';
import { StarfieldThemeProvider } from '../components/StarfieldThemeProvider';

export const metadata: Metadata = { title: 'Hand Lab · 学习实验室', description: 'Python、C++ 与数学思维课件，课堂工具、互动游戏，以及学习和创作手记。', icons: { icon: '/favicon.svg' } };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN" suppressHydrationWarning><body><StarfieldThemeProvider>{children}</StarfieldThemeProvider></body></html>;
}

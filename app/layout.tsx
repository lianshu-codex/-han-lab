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
import './portfolio/workflow-slider.css';
import './brand-animation.css';
import './coast.css';
import { StarfieldThemeProvider } from '../components/StarfieldThemeProvider';

export const metadata: Metadata = { title: 'Hand Lab · 学习实验室', description: 'Python、C++ 与数学思维课件，教师备课工作流、开源项目和课堂实践。', icons: { icon: '/favicon.svg' } };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN" suppressHydrationWarning><body><StarfieldThemeProvider>{children}</StarfieldThemeProvider></body></html>;
}

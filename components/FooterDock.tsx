'use client';

import { ArrowUpToLine, FileUser, FlaskConical, GalleryHorizontalEnd, Shuffle } from 'lucide-react';
import Image from 'next/image';
import { useMemo } from 'react';
import { MagneticDock, type DockItem } from './motiq/magnetic-dock/registry/cursor/magnetic-dock';
import { siteRoutes } from './SiteHeader';
import './footer-dock.css';

type Contact = {
  id: string;
  label: string;
  href: string;
  image: string;
  darkImage?: string;
};

const contacts: Contact[] = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/lianshu-codex', image: 'github-black.svg', darkImage: 'github-white.svg' },
  { id: 'gmail', label: 'Gmail', href: 'mailto:hand.one2001@gmail.com', image: 'gmail.svg' },
  { id: 'x', label: 'X', href: 'https://x.com/wlianshu', image: 'x.svg' },
  { id: 'chatgpt', label: 'ChatGPT @hand20010611', href: 'https://chatgpt.com/u/hand20010611', image: 'chatgpt-black.svg', darkImage: 'chatgpt-white.svg' },
];

const navigationIcons = {
  '/research': FlaskConical,
  '/portfolio': GalleryHorizontalEnd,
  '/resume': FileUser,
};

const tint: [string, string] = ['var(--surface)', 'var(--dock-tile-tint)'];
const socialItems: DockItem[] = contacts.map(({ id, label, href, image, darkImage }) => ({
  id, label, href, tint,
  icon: <>
    <Image src={'/contact/' + image} className={darkImage ? 'contact-icon-light' : undefined} alt="" width={28} height={28} unoptimized />
    {darkImage && <Image src={'/contact/' + darkImage} className="contact-icon-dark" alt="" width={28} height={28} unoptimized />}
  </>,
}));

const navigationItems: DockItem[] = siteRoutes.flatMap(([label, href]) => {
  if (href === '/') return [];
  const Icon = navigationIcons[href];
  return [{ id: href.slice(1), label, href, tint, icon: <Icon aria-hidden="true" /> }];
});

const randomWork: DockItem = { id: 'explore', label: '随机逛一逛', tint, icon: <Shuffle aria-hidden="true" /> };
const returnToTop: DockItem = { id: 'top', label: '返回顶部', href: '#', tint, icon: <ArrowUpToLine aria-hidden="true" /> };

export function FooterDock({ exploreLinks }: { exploreLinks?: readonly string[] }) {
  const items = useMemo(() => [
    ...socialItems, ...navigationItems, ...(exploreLinks ? [randomWork] : []), returnToTop,
  ], [exploreLinks]);

  function selectItem(id: string) {
    if (id !== randomWork.id || !exploreLinks) return;
    window.location.assign(exploreLinks[Math.floor(Math.random() * exploreLinks.length)] ?? '/portfolio');
  }

  return (
    <nav aria-label="页脚快捷栏">
      <MagneticDock items={items} className="hl-footer-dock" magnetRadius={64} maxScale={1.4} lift={18} onSelect={selectItem} />
    </nav>
  );
}

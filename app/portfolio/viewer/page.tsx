'use client';

import { useSearchParams } from 'next/navigation';
import { resolvePreview } from '../../../lib/portfolio-navigation';
import { pptGroups } from '../teaching-works';
import { apps, agents, games } from '../web-works';

const previewWorks = [
  ...apps.map((work) => ({ ...work, returnHref: '/portfolio#apps' })),
  ...agents.map((work) => ({ ...work, returnHref: '/portfolio#agents' })),
  ...games.map((work) => ({ ...work, returnHref: '/portfolio#games' })),
  ...Object.entries(pptGroups).flatMap(([category, works]) => works.map((work) => ({
    ...work, returnHref: `/portfolio?category=${encodeURIComponent(category)}#ppt`,
  }))),
];

export default function PortfolioViewerPage() {
  const params = useSearchParams();
  const requestedSource = params.get('src') || '';
  const work = resolvePreview(requestedSource, previewWorks);
  const source = work?.href;
  const title = params.get('title') || work?.title || '作品预览';

  return (
    <main className="standalone-viewer">
      <header>
        <a href={work?.returnHref || '/portfolio'}>← 返回作品集</a>
        <strong>{title}</strong>
        <span>使用浏览器后退键也可返回</span>
      </header>
      {source ? (
        <iframe src={source} title={title} allow="fullscreen" allowFullScreen />
      ) : (
        <div className="viewer-error">
          <p>预览地址无效。</p>
          <a href="/portfolio">返回作品集</a>
        </div>
      )}
    </main>
  );
}

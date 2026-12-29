'use client';

import { useSearchParams } from 'next/navigation';
import { SiteChapterRail, type PageChapter } from '../../../components/SiteChapterRail';
import { resolvePreview } from '../../../lib/portfolio-navigation';
import { pptGroups } from '../teaching-works';
import { apps, agents, games } from '../web-works';

const previewWorks = [
  ...apps.map((work) => ({ ...work, returnHref: work.href === '/portfolio/apps/random-roll-call.html' ? '/#roll-call' : '/portfolio' })),
  ...agents.map((work) => ({ ...work, returnHref: '/portfolio#agents' })),
  ...games.map((work) => ({ ...work, returnHref: '/portfolio' })),
  ...Object.entries(pptGroups).flatMap(([category, works]) => works.map((work) => ({
    ...work, returnHref: `/portfolio?category=${encodeURIComponent(category)}#ppt`,
  }))),
];

export default function PortfolioViewerPage() {
  const params = useSearchParams();
  const requestedSource = params.get('src') || '';
  const work = resolvePreview(requestedSource, previewWorks);
  const page = Number(params.get('page'));
  const source = work?.href && (Number.isInteger(page) && page > 0 ? work.href + '#page=' + page : work.href);
  const title = params.get('title') || work?.title || '作品预览';
  const chapters: PageChapter[] = [
    { id: 'work-preview', title: '当前预览' },
    ...(work?.returnHref ? [{ id: 'work-category', title: '返回作品分类', href: work.returnHref }] : []),
    { id: 'portfolio-index', title: '作品集首页', href: '/portfolio' },
  ];

  return (
    <main className="standalone-viewer">
      <header>
        <a href={work?.returnHref || '/portfolio'}>← 返回作品集</a>
        <strong>{title}</strong>
        <span>使用浏览器后退键也可返回</span>
      </header>
      <SiteChapterRail chapters={chapters} label="作品预览" />
      {source ? (
        <iframe id="work-preview" src={source} title={title} allow="fullscreen" allowFullScreen />
      ) : (
        <div id="work-preview" className="viewer-error">
          <p>预览地址无效。</p>
          <a href="/portfolio">返回作品集</a>
        </div>
      )}
    </main>
  );
}

import { SiteFooter } from '../../components/SiteFooter';
import { SiteHeader } from '../../components/SiteHeader';
import { SiteChapterRail } from '../../components/SiteChapterRail';
import { StarfieldBackground } from '../../components/upstream/StarfieldBackground';
import { ResearchMotto } from './research-motto';
import { essaySections } from './essay';
import './research.css';

export const metadata = { title: '相信AI、投资AI、拥抱AI · Hand Lab 研究' };

const chapterLabels = ['Beginning', 'Practice', 'Learning', 'Direction', 'Portfolio'];
const chapters = [
  { id: 'page-intro', title: '研究手记' },
  ...essaySections.map(({ id, title }) => ({ id, title })),
  { id: 'contact', title: '联系我' },
];

export default function ResearchPage() {
  return <>
    <StarfieldBackground />
    <SiteHeader active="/research" />
    <main id="main-content" tabIndex={-1} className="layout research-page">
      <header id="page-intro" className="research-cover">
        <p className="research-byline">研究手记 <span aria-hidden="true">/</span> 少卿</p>
        <ResearchMotto />
        <p className="research-subtitle">一个持续学习、实践与探索人工智能的过程。</p>
      </header>
      <SiteChapterRail label="研究" chapters={chapters} />
      <div className="research-layout">
        <aside className="research-aside">
          <nav aria-label="文章目录">
            <h2>文章目录</h2>
            <ol>{essaySections.map(({ id, title }, i) => <li key={id}>
              <a href={'#' + id}><span aria-hidden="true">{String(i + 1).padStart(2, '0')}.</span>{title}</a>
            </li>)}</ol>
          </nav>
        </aside>
        <article aria-labelledby="research-title" className="research-essay">
          {essaySections.map(({ id, title, body }, i) =>
            <section key={id} id={id}>
              <div className="research-chapter-label" aria-hidden="true">
                {String(i + 1).padStart(2, '0')} / {chapterLabels[i]}
              </div>
              <h2>{title}</h2>
              <div className="research-prose">{body}</div>
            </section>
          )}
        </article>
      </div>
    </main>
    <SiteFooter />
  </>;
}

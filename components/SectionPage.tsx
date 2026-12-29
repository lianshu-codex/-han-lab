import { StarfieldBackground } from './upstream/StarfieldBackground';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { SiteChapterRail, type PageChapter } from './SiteChapterRail';

type SectionPageProps = {
  path: '/resume';
  eyebrow: string;
  title: string;
  intro: string;
  chapters: PageChapter[];
  children: React.ReactNode;
};

export function SectionPage({ path, eyebrow, title, intro, chapters, children }: SectionPageProps) {
  return (
    <>
      <StarfieldBackground />
      <SiteHeader active={path} />
      <main id="main-content" tabIndex={-1} className="layout section-page">
        <header className="section-page-intro" id="page-intro">
          <p className="eyebrow"><span className="dot" /> {eyebrow}</p>
          <h1 className="name-aberration" data-text={title}>{title}</h1>
          <p>{intro}</p>
        </header>
        <SiteChapterRail label={title} chapters={[
          { id: 'page-intro', title },
          ...chapters,
          { id: 'contact', title: '联系我' },
        ]} />
        <div className="section-page-body">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}

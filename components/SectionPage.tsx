import { StarfieldBackground } from './upstream/StarfieldBackground';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

type SectionPageProps = {
  path: '/research' | '/blog' | '/resume';
  eyebrow: string;
  title: string;
  intro: string;
  children: React.ReactNode;
};

export function SectionPage({ path, eyebrow, title, intro, children }: SectionPageProps) {
  return (
    <>
      <StarfieldBackground />
      <SiteHeader active={path} />
      <main className="layout section-page">
        <header className="section-page-intro">
          <p className="eyebrow"><span className="dot" /> {eyebrow}</p>
          <h1 className="name-aberration" data-text={title}>{title}</h1>
          <p>{intro}</p>
        </header>
        <div className="section-page-body">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}

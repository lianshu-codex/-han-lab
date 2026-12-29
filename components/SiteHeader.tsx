import { ThemeToggle } from './ThemeToggle';
import { SiteRoundedMenu } from './codrops/expanding-rounded-menu/SiteRoundedMenu';
import '../app/home-lab.css';

export const siteRoutes = [
  ['首页', '/'],
  ['研究', '/research'],
  ['作品集', '/portfolio'],
  ['简历', '/resume'],
] as const;

function SiteBrand() {
  return (
    <a className="hl-brand" href="/" aria-label="Hand Lab 首页">
      <span className="brand-scene" aria-hidden="true">
        <span className="brand-sun" />
        <span className="brand-world" />
        <span className="brand-book" />
        <span className="brand-orbit"><span className="brand-plane" /></span>
        <span className="brand-star brand-star-top" />
        <span className="brand-star brand-star-bottom" />
        <span className="brand-star brand-star-small" />
      </span>
      <span className="hl-brand-mark" aria-hidden="true">H</span>
    </a>
  );
}

export function SiteHeader({ active }: { active: string }) {
  return (
    <header className="hl-home hl-chrome hl-header hl-round-header">
      <a className="hl-skip" href={active === '/' ? '#about' : '#main-content'}>跳到正文</a>
      <div className="hl-nav-shell">
        <SiteBrand />
        <SiteRoundedMenu active={active} />
        <div className="hl-round-actions">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

import { ThemeToggle } from './ThemeToggle';

export const siteRoutes = [
  ['首页', '/'],
  ['研究', '/research'],
  ['博客', '/blog'],
  ['作品集', '/portfolio'],
  ['简历', '/resume'],
] as const;

export function SiteHeader({ active, trailing }: { active: string; trailing?: React.ReactNode }) {
  return (
    <header className="site-header">
      <nav className="layout nav-shell" aria-label="主导航">
        <a className="explorer-brand" href="/" aria-label="Hand Lab 首页">
          <span className="brand-scene" aria-hidden="true">
            <span className="brand-sun" />
            <span className="brand-world" />
            <span className="brand-book" />
            <span className="brand-orbit"><span className="brand-plane" /></span>
            <span className="brand-star brand-star-top" />
            <span className="brand-star brand-star-bottom" />
            <span className="brand-star brand-star-small" />
          </span>
          <span className="explorer-brand-name">Hand Lab</span>
        </a>
        <div className="nav-links">
          {siteRoutes.map(([label, href]) => (
            <a className={active === href ? 'nav-link active' : 'nav-link'} href={href} aria-label={label} aria-current={active === href ? 'page' : undefined} key={href}>
              <span className="glitch-text" data-text={label}>{label}</span>
            </a>
          ))}
        </div>
        <div className="header-actions">{trailing}<ThemeToggle /></div>
      </nav>
    </header>
  );
}

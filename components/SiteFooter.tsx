import { workUrl } from '../app/lab-content';
import { pptGroups } from '../app/portfolio/teaching-works';
import { apps, games } from '../app/portfolio/web-works';
import { FooterExplore } from './FooterExplore';
import { siteRoutes } from './SiteHeader';

const contacts = [
  { name: 'GitHub', href: 'https://github.com/lianshu-codex', icon: 'github-black.svg', darkIcon: 'github-white.svg' },
  { name: 'Gmail', href: 'mailto:hand.one2001@gmail.com', icon: 'gmail.png' },
  { name: 'X', href: 'https://x.com/wlianshu', icon: 'x-black.png', darkIcon: 'x-white.png' },
  { name: 'ChatGPT @hand20010611', href: 'https://chatgpt.com/u/hand20010611', icon: 'chatgpt.png' },
];

const exploreLinks = [...pptGroups['HTML PPT'], ...apps, ...games].flatMap(
  ({ href, title }) => href ? [workUrl(href, title)] : [],
);

export function SiteFooter() {
  return <footer className="layout lab-footer">
    <div className="lab-footer-info">
      <div className="lab-footer-brand"><strong>Hand Lab</strong><span>课程、工具与动手实践</span></div>
      <nav aria-label="页脚导航">{siteRoutes.filter(([, href]) => href !== '/').map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
      <nav className="lab-footer-contacts" aria-label="个人联系方式">
        {contacts.map(({ name, href, icon, darkIcon }) => (
          <a key={name} href={href}>
            <img src={'/contact/' + icon} className={darkIcon ? 'contact-icon-light' : undefined} alt="" width={18} height={18} />
            {darkIcon && <img src={'/contact/' + darkIcon} className="contact-icon-dark" alt="" width={18} height={18} />}
            {name}
          </a>
        ))}
      </nav>
      <small>© 2026 Hand Lab · 作品来源与许可见各作品说明</small>
    </div>
    <FooterExplore links={exploreLinks} />
  </footer>;
}

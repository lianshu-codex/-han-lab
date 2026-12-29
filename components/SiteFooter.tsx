import Image from 'next/image';
import { workUrl } from '../app/lab-content';
import { pptGroups } from '../app/portfolio/teaching-works';
import { apps, games } from '../app/portfolio/web-works';
import { FooterDock } from './FooterDock';
import { WeChatCopy } from './WeChatCopy';
import '../app/home-lab.css';

export const wechat = 'yhzx0611';

const exploreLinks = [...pptGroups['HTML PPT'], ...apps, ...games].flatMap(
  ({ href, title }) => href ? [workUrl(href, title)] : [],
);

export function SiteFooter({ home = false }: { home?: boolean }) {
  return (
    <footer className="hl-home hl-chrome hl-contact" id="contact">
      <div className="hl-wrap hl-contact-inner">
        <div className="hl-contact-card" data-enter={home ? 'contact' : undefined}>
          <Image src="/profile/shaoqing-cat.webp" alt="" width={64} height={64} unoptimized />
          <div><h2 className="hl-heading-3">联系我</h2></div>
          <WeChatCopy value={wechat} />
        </div>
        <FooterDock exploreLinks={home ? undefined : exploreLinks} />
        {!home && <small className="hl-footer-credit">© 2026 Hand Lab · 作品来源与许可见各作品说明</small>}
      </div>
    </footer>
  );
}

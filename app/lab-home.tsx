import Image from 'next/image';
import { HomeScrollMotion } from '../components/HomeScrollMotion';
import { StarfieldBackground } from '../components/upstream/StarfieldBackground';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { HomeCourseGallery } from './home-course-gallery';
import { HomeWorkShowcase } from './home-work-showcase';
import { CeilingShowcase } from './ceiling-showcase';

export default function LabHome() {
  return <>
    <StarfieldBackground />
    <SiteHeader active="/" />
    <HomeScrollMotion />
    <main className="layout lab-home" id="home">
      <section className="lab-hero" aria-labelledby="home-title">
        <div className="lab-hero-copy">
          <p className="lab-kicker">课程 · 工具 · 动手实践</p>
          <h1 id="home-title" aria-label="Hand Lab 学习，从动手开始。"><span className="hero-name glitch-text" data-text="Hand Lab">Hand Lab</span><span className="glitch-text" data-text="学习，从动手开始。">学习，从动手开始。</span></h1>
          <p className="lab-hero-description">把复杂问题拆开，把一个想法做出来。<br />这里收藏教学课件、课堂工具，以及值得亲手尝试的小作品。</p>
          <nav className="lab-hero-actions" aria-label="首页快捷入口"><a className="lab-button" href="#courses">找一份课件</a><a className="lab-text-link" href="/portfolio">体验作品</a></nav>
        </div>
        <aside className="lab-profile" aria-labelledby="profile-name">
          <Image className="lab-profile-photo" src="/profile/shaoqing-cat.webp" alt="少卿的橘猫微信头像" width={800} height={800} unoptimized priority />
          <div className="lab-profile-info">
            <h2 id="profile-name">少卿</h2>
            <p className="lab-profile-region">河北 · 秦皇岛</p>
            <dl className="lab-profile-contact"><dt>微信号</dt><dd>yhzx0611</dd></dl>
          </div>
        </aside>
      </section>

      <HomeCourseGallery />

      <section className="lab-section" id="portfolio" aria-labelledby="works-title">
        <div className="lab-section-heading"><div><h2 id="works-title">小程序展示</h2></div><a className="lab-text-link" href="/portfolio">全部作品</a></div>
        <HomeWorkShowcase />
      </section>

      <CeilingShowcase />

    </main>
    <SiteFooter />
  </>;
}

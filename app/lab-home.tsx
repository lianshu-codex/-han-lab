import Image from 'next/image';
import { StarAvatar } from './star-avatar';
import { HomeScrollMotion } from '../components/HomeScrollMotion';
import { StarfieldBackground } from '../components/upstream/StarfieldBackground';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { HomeEntrance, HomeNavigation } from './home-exhibits';
import { HomeCourseGallery } from './home-course-gallery';
import { ResumePreview } from '../components/ResumePreview';
import { Beginnings, beginningsTitle } from './research/beginnings';

export default function LabHome() {
  return <div className="hl-hybrid" id="top">
    <StarfieldBackground adaptive />
    <SiteHeader active="/" />
    <HomeEntrance />
    <HomeScrollMotion />
    <main className="layout lab-home" id="home">
      <section className="lab-hero" id="about" aria-labelledby="home-title">
        <h1 id="home-title" aria-label="Hand Lab"><span className="glitch-text" data-text="Hand Lab">Hand Lab</span></h1>
        <div className="lab-profile-identity">
          <p className="lab-profile-name">少卿</p>
          <p className="lab-profile-region">河北 · 秦皇岛</p>
        </div>
        <StarAvatar>
          <Image className="lab-profile-photo" src="/profile/shaoqing-cat.webp" alt="少卿的橘猫头像" width={800} height={800} unoptimized priority />
        </StarAvatar>
        <p className="lab-hero-description">我是一位00后小伙汁，在这里分享自己的作品，欢迎来到我的网站</p>
      </section>

      <section className="lab-section home-experience" id="experience" aria-labelledby="experience-title">
        <div className="lab-section-heading">
          <h2 id="experience-title">个人经历</h2>
        </div>
        <div className="home-experience-panel">
          <h3>{beginningsTitle}<span className="paper-flight" aria-hidden="true" /></h3>
          <div className="home-experience-copy">
            <Beginnings />
            <a className="lab-text-link" href="/research">查看完整研究手记</a>
          </div>
        </div>
      </section>

      <HomeNavigation />

      <HomeCourseGallery />

      <section className="lab-section" id="resume-preview" aria-labelledby="resume-preview-title">
        <div className="lab-section-heading">
          <h2 id="resume-preview-title">简历</h2>
        </div>
        <ResumePreview home />
      </section>

    </main>
    <SiteFooter home />
  </div>;
}

'use client';

export function FooterExplore({ links }: { links: readonly string[] }) {
  function openRandomWork() {
    window.location.assign(links[Math.floor(Math.random() * links.length)] ?? '/portfolio');
  }

  return (
    <aside className="lab-footer-explore" aria-label="探索作品">
      <div>
        <button className="lab-footer-random lab-text-link" type="button" onClick={openRandomWork}>
          随机逛一逛 <span aria-hidden="true">↗</span>
        </button>
        <p>随机打开一份课件、工具或小游戏。</p>
        <a className="lab-footer-top" href="#top">回到顶部 ↑</a>
      </div>
      <img className="lab-footer-cat" src="/brand/resting-cat.webp" width={660} height={220} alt="" loading="lazy" />
    </aside>
  );
}

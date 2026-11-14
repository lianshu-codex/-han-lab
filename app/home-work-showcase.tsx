'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { workUrl } from './lab-content';
import { apps, games } from './portfolio/web-works';
import type { PortfolioWork } from './portfolio/work-types';
import { useVisibleDemo } from './use-visible-demo';

function demoFor(works: PortfolioWork[], href: string, clip: string, description: string, videoVersion = 2) {
  const work = works.find((item) => item.href === href)!;
  return {
    title: work.title,
    href: workUrl(href, work.title),
    description,
    poster: '/lab/work-demos/' + clip + '.jpg?v=' + (clip === 'roll-call' ? videoVersion : 2),
    video: '/lab/work-demos/' + clip + '.mp4?v=' + videoVersion,
  };
}

const rollCall = demoFor(apps, '/portfolio/apps/random-roll-call.html', 'roll-call', '用示例名单演示，完整播放点名动画后揭晓结果。', 4);
const tools = [
  demoFor(apps, '/portfolio/apps/piano-c3-c5.html', 'piano', '按下琴键，看看音符如何跟着变化。'),
  demoFor(apps, '/portfolio/apps/lesson-planner.html', 'planner', '录入固定课表，按周查看备课进度。'),
];
const gameDemo = demoFor(games, '/portfolio/games/2048-classic/index.html', '2048', '滑动方块，把相同数字合在一起。');

function DemoCard({
  demo, placement, playing,
}: {
  demo: ReturnType<typeof demoFor>;
  placement: 'featured' | 'top' | 'bottom';
  playing: boolean;
}) {
  return (
    <article className={'work-demo-card work-demo-card--' + placement}>
      <div className="work-demo-copy">
        <h3>
          <a className="work-demo-target" href={demo.href}>
            <span className="work-demo-title">{demo.title}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </h3>
        <p>{demo.description}</p>
      </div>
      <div className="work-demo-screen" key={demo.video} aria-hidden="true">
        {playing ? (
          <video src={demo.video} poster={demo.poster} autoPlay loop muted playsInline preload="metadata" />
        ) : (
          <Image
            src={demo.poster}
            alt=""
            width={placement === 'featured' ? 756 : 1152}
            height={placement === 'featured' ? 486 : 648}
            unoptimized
            loading="lazy"
          />
        )}
      </div>
    </article>
  );
}

export function HomeWorkShowcase() {
  const { container: grid, playing } = useVisibleDemo();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setTick((value) => value + 1), 5000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const top = tools[Math.ceil(tick / 2) % tools.length];

  return (
    <div className="work-demo-grid" ref={grid}>
      <DemoCard demo={rollCall} placement="featured" playing={playing} />
      <DemoCard demo={top} placement="top" playing={playing} />
      <DemoCard demo={gameDemo} placement="bottom" playing={playing} />
    </div>
  );
}

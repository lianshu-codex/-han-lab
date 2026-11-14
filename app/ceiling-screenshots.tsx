'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useVisibleDemo } from './use-visible-demo';

const columns = [
  [
    { file: 'overview.webp', title: '用量总览', alt: 'Ceiling 用量总览，显示多个 AI 服务的额度及余额', width: 1080, height: 720 },
    { file: 'taskbar.png', title: '任务栏显示', alt: 'Windows 任务栏上的 Codex、DeepSeek 和 DeepSeek Harness 额度条', width: 334, height: 37 },
  ],
  [
    { file: 'harness.webp', title: 'DeepSeek Harness 明细', alt: 'DeepSeek Harness 的余额和 Token 用量明细', width: 1080, height: 720 },
    { file: 'taskbar-details.png', title: '悬停展开额度明细', alt: '鼠标悬停后展开的面板，显示会话额度、每周额度、余额和 Token 用量', width: 430, height: 493 },
  ],
];

export function CeilingScreenshots({ media }: { media: string }) {
  const { container, playing } = useVisibleDemo();
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!playing || paused) return;
    const timer = window.setInterval(() => setTick((value) => value + 1), 5000);
    return () => window.clearInterval(timer);
  }, [playing, paused]);

  return (
    <div className="ceiling-screenshots" ref={container}>
      {columns.map((screenshots, column) => {
        const active = Math.floor((tick + 1 - column) / 2) % screenshots.length;
        return (
          <div className="ceiling-screenshot-column" key={screenshots[0].file}>
            {screenshots.map(({ file, title, alt, width, height }, index) => (
              <figure key={file} className={index === active ? undefined : 'ceiling-screenshot-inactive'}>
                <a href={media + '/' + file} target="_blank" rel="noopener noreferrer"
                  aria-label={'查看大图：' + title} onFocus={() => setPaused(true)}
                  onBlur={() => setPaused(false)}
                >
                  <Image src={media + '/' + file} alt={alt} width={width} height={height} unoptimized />
                  <span aria-hidden="true">↗</span>
                </a>
                <figcaption>{title}</figcaption>
              </figure>
            ))}
          </div>
        );
      })}
    </div>
  );
}

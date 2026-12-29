'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './home-rail-previews.css';
import { HomeChapterScrubber } from './home-chapter-scrubber';

export type Frame = { image: string; label: string; detail: string };
export type Exhibit = {
  title: string;
  label: string;
  description: string;
  href: string;
  frames: Frame[];
  video?: string;
};

const localLinks = [
  ['介绍', 'about'],
  ['个人经历', 'experience'],
  ['作品集', 'courses'],
  ['简历', 'resume-preview'],
  ['联系', 'contact'],
];

const railStyles = {
  orbit: ['A', '章节控制台'],
  signal: ['B', '极细刻度'],
  index: ['C', '弹出导航盘'],
} as const;

type RailStyle = keyof typeof railStyles;
const railStyleKeys = Object.keys(railStyles) as RailStyle[];

function readRailStyle() {
  const style = new URLSearchParams(location.search).get('rail');
  return railStyleKeys.find((key) => key === style);
}

export function HomeNavigation() {
  const [preview, setPreview] = useState(false);
  useEffect(() => { setPreview(Boolean(readRailStyle())); }, []);
  return preview ? <PreviewHomeNavigation /> : <HomeChapterScrubber />;
}

function PreviewHomeNavigation() {
  const [active, setActive] = useState('about');
  const [expanded, setExpanded] = useState(false);
  const [previewStyle, setPreviewStyle] = useState<RailStyle>();
  const rail = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const currentIndex = localLinks.findIndex(([, id]) => id === active);
  const currentLabel = localLinks[currentIndex][0];
  const marker = { '--rail-current': currentIndex } as CSSProperties;

  useEffect(() => {
    const style = readRailStyle();
    setPreviewStyle(style);
    setExpanded(style === 'index');
  }, []);

  function selectRailStyle(style: RailStyle) {
    const url = new URL(location.href);
    url.searchParams.set('rail', style);
    history.replaceState(history.state, '', url);
    setPreviewStyle(style);
    setExpanded(style === 'index');
  }

  useEffect(() => {
    const sections = localLinks.flatMap(([, id]) => {
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    if (!sections.length) return;

    const header = document.querySelector('.hl-header .hl-nav-shell');
    let frame = 0;
    function updateLocation() {
      frame = 0;
      const root = document.documentElement;
      const readingLine = Math.max(header?.getBoundingClientRect().bottom ?? 0, window.innerHeight * .27);
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 4;

      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > readingLine) break;
        current = section;
      }
      setActive(atBottom ? sections[sections.length - 1].id : current.id);
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updateLocation);
    };
    const resize = new ResizeObserver(schedule);
    sections.forEach((section) => resize.observe(section));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !rail.current?.contains(event.target)) setExpanded(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded]);

  return (
    <>
      <nav className="hl-section-rail" aria-label="首页目录" ref={rail} data-preview={previewStyle}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !expanded) return;
          setExpanded(false);
          toggle.current?.focus();
        }}>
        {previewStyle === 'orbit' ? (
          <div className="hl-orbit-console">
            <div className="hl-orbit-screen" aria-hidden="true">
              <span>当前章节</span>
              <strong key={active}>{currentLabel}</strong>
              <div className="hl-orbit-progress">
                {localLinks.map(([, id], index) => <i key={id} data-passed={index <= currentIndex} />)}
              </div>
            </div>
            <div className="hl-orbit-shortcuts">
              {localLinks.map(([label, id], index) => (
                <a key={id} href={'#' + id} aria-current={id === active ? 'location' : undefined}>
                  <span aria-hidden="true">{index + 1 + ''}</span>{label}
                </a>
              ))}
            </div>
          </div>
        ) : previewStyle === 'signal' ? (
          <ol className="hl-signal-strip" style={marker}>
            {localLinks.map(([label, id], index) => (
              <li key={id}>
                <a href={'#' + id} aria-label={label} aria-current={id === active ? 'location' : undefined}
                  data-passed={index < currentIndex}>
                  <i aria-hidden="true" />
                  <span aria-hidden="true">{label}</span>
                </a>
              </li>
            ))}
          </ol>
        ) : previewStyle === 'index' ? (
          <div className="hl-command-dock">
            <div className="hl-command-panel" id="hl-command-links" hidden={!expanded}>
              <p>跳转到</p>
              <div className="hl-command-grid">
                {localLinks.map(([label, id], index) => (
                  <a key={id} href={'#' + id} aria-current={id === active ? 'location' : undefined}
                    onClick={() => setExpanded(false)}>
                    <span aria-hidden="true">{['⌂', '▤', '↗'][index]}</span>{label}
                  </a>
                ))}
              </div>
            </div>
            <button type="button" className="hl-command-trigger" ref={toggle}
              aria-label={'首页目录，当前 ' + currentLabel} aria-controls="hl-command-links"
              aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              <span>{currentLabel}</span><i aria-hidden="true" />
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="hl-rail-toggle" ref={toggle} aria-label={'首页目录，当前 ' + currentLabel}
              aria-controls="hl-directory-links" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              <span className="hl-rail-toggle-label">目录</span><span>{currentLabel}</span>
              <span className="hl-rail-chevron" aria-hidden="true" />
            </button>
            <p className="hl-rail-caption" aria-hidden="true">本页目录</p>
            <ul className="hl-rail-links" id="hl-directory-links" data-expanded={expanded} style={marker}>
              {localLinks.map(([label, id]) => (
                <li key={id}>
                  <a href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={() => {
                    setActive(id);
                    setExpanded(false);
                  }}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>
      {previewStyle && (
        <div className="hl-rail-preview-switch" role="group" aria-label="侧栏预览样式">
          <span className="hl-preview-style-label">{railStyles[previewStyle][1]}</span>
          {railStyleKeys.map((style) => (
            <button key={style} type="button" aria-pressed={style === previewStyle}
              title={railStyles[style][1]} aria-label={railStyles[style].join(' ')} onClick={() => selectRailStyle(style)}>
              {railStyles[style][0]}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function HomeEntrance() {
  useEffect(() => {
    const sections = document.querySelectorAll('.hl-home [data-enter]');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('hl-arrived');
        observer.unobserve(entry.target);
      }
    }, { threshold: .16 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return null;
}

function PreviewPlayer({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [needsManual, setNeedsManual] = useState(false);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        clip.pause();
        return;
      }
      setVisible(true);
    }, { threshold: .35 });
    observer.observe(clip);
    const onPreference = () => { if (preference.matches) clip.pause(); };
    preference.addEventListener('change', onPreference);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', onPreference);
    };
  }, []);

  useEffect(() => {
    if (visible && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.current?.play().catch(() => setNeedsManual(true));
    }
  }, [visible]);

  return <div className="hl-player">
    <video ref={video} src={visible ? src : undefined} poster={poster} muted playsInline loop controls={visible} preload="none" aria-label={label} />
    {needsManual && <span className="hl-player-message">按播放键开始预览</span>}
  </div>;
}

export function ExhibitGallery({ items, variant }: { items: Exhibit[]; variant: 'study' | 'arcade' | 'project' }) {
  const [chosen, setChosen] = useState(0);
  const [page, setPage] = useState(0);
  const item = items[chosen];
  const frame = item.frames[page];
  const hasSteps = item.frames.length > 1;
  const [watch, setWatch] = useState(true);
  const copy = variant === 'study' ? '打开课件' : variant === 'arcade' ? '在线体验' : '打开作品';

  function choose(index: number) {
    setChosen(index);
    setPage(0);
    setWatch(true);
  }

  function selectPage(index: number) {
    setPage(index);
    setWatch(false);
  }

  return <div className={'hl-gallery hl-gallery-' + variant}>
    <div className="hl-exhibit-switch" role="group" aria-label="选择预览作品">
      {items.map(({ title, label }, index) => <button key={title} type="button" onClick={() => choose(index)}
        aria-pressed={chosen === index}>
        <span>{label}</span><strong>{title}</strong>
      </button>)}
    </div>
    <div className="hl-exhibit-main">
      <figure className="hl-media" key={item.title + ':' + item.href} data-work={item.title}>
        <div className="hl-media-top"><span aria-hidden="true"><i /><i /><i /></span><span>{item.title}</span></div>
        {watch && item.video ? <PreviewPlayer src={item.video} poster={frame.image} label={item.title + '操作演示'} />
          : <div className="hl-image" key={frame.image}>
            <img src={frame.image} width="768" height="432" loading="lazy" alt={item.title + '实拍画面 · ' + frame.label} />
          </div>}
        <figcaption>
          <span aria-live="polite">{watch && item.video ? '实际操作录屏' : frame.label}</span>
          {hasSteps && <div className="hl-slide-controls" role="group" aria-label="预览画面">
            <button type="button" aria-label="上一张" onClick={() => selectPage((page + item.frames.length - 1) % item.frames.length)}>‹</button>
            <span>{page + 1} / {item.frames.length}</span>
            <button type="button" aria-label="下一张" onClick={() => selectPage((page + 1) % item.frames.length)}>›</button>
          </div>}
        </figcaption>
      </figure>
      <div className="hl-exhibit-info" key={item.title}>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        {hasSteps && <div className="hl-step-list" role="group" aria-label="查看内容步骤">
          {item.frames.map(({ label }, index) => <button type="button" onClick={() => selectPage(index)} key={label}
            aria-pressed={! (watch && item.video) && page === index}><span>{String(index + 1).padStart(2, '0')}</span>{label}</button>)}
        </div>}
        <p className="hl-frame-note">{frame.detail}</p>
        <div className="hl-exhibit-links">
          <a className="hl-button hl-primary" href={item.href}>{copy} <span aria-hidden="true">↗</span></a>
          {item.video && !watch && <button className="hl-button hl-secondary" onClick={() => setWatch(true)}>播放录屏</button>}
        </div>
      </div>
    </div>
  </div>;
}

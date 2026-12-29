'use client';

import { useEffect, useState } from 'react';
import { ChapterScrubber, type Chapter } from '@/components/21st/ruixen-ui-chapter-scrubber/registry/ruixenui/chapter-scrubber';
import './site-chapter-rail.css';

export type PageChapter = {
  id: string;
  title: string;
  description?: string;
  href?: string;
};

export function SiteChapterRail({ chapters, label }: { chapters: PageChapter[]; label: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const sections = chapters.map(({ id, href }) => href ? null : document.getElementById(id));
    let frame = 0;

    function update() {
      frame = 0;
      const { scrollY, innerHeight } = window;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const hashIndex = chapters.findIndex(({ id }) => window.location.hash === '#' + id);
      const target = sections[hashIndex];
      // Several anchors can share the last reachable scroll position on a short page.
      if (target) {
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const destination = Math.min(maxScroll, Math.max(0, scrollY + target.getBoundingClientRect().top - margin));
        if (Math.abs(scrollY - destination) <= 4) {
          setCurrentIndex(hashIndex);
          return;
        }
      }

      const atBottom = scrollY > 0 && maxScroll - scrollY <= 4;
      const readingLine = Math.min(144, Math.max(108, innerHeight * .16));
      let current = 0;
      sections.forEach((section, index) => {
        if (section && (atBottom || section.getBoundingClientRect().top <= readingLine)) current = index;
      });
      setCurrentIndex(current);
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(document.documentElement);
    sections.forEach(section => { if (section) resize.observe(section); });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    update();

    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      cancelAnimationFrame(frame);
    };
  }, [chapters]);

  function selectChapter({ id }: Chapter, index: number) {
    const { href } = chapters[index];
    if (href) {
      window.location.assign(href);
      return;
    }

    const section = document.getElementById(id);
    if (!section) return;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    history.replaceState(history.state, '', '#' + id);
    section.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' });
    setCurrentIndex(index);
  }

  return (
    <nav aria-label={label + '目录'} className="hl-chapter-scrubber">
      <ChapterScrubber chapters={chapters} currentIndex={currentIndex}
        onSelect={selectChapter} label={label + '章节'} side="left" rowHeight={30}
        restLength={14} peakLength={48} radius={2.8} />
    </nav>
  );
}

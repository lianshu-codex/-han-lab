'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GravityWall } from '../../components/podie/uicapsule--gravity-wall/author/1/gravity-wall';
import type { Photo } from '../../components/podie/uicapsule--gravity-wall/author/3/photos';
import { getWorkPhotos, PhotoGrid } from './PhotoGrid';
import type { PortfolioWork } from './work-types';

function sample<T>(items: T[], limit: number): T[] {
  if (limit < 2) return items.slice(0, limit);
  if (items.length <= limit) return items;
  return Array.from({ length: limit }, (_, index) =>
    items[Math.round(index * (items.length - 1) / (limit - 1))],
  );
}

function collectPhotos(works: PortfolioWork[], category: string) {
  return works.flatMap(work => getWorkPhotos(work).map(photo => ({
    work, page: photo.page,
    entry: {
      slug: photo.src,
      title: photo.page ? (photo.caption ?? work.title) + ' · 第 ' + photo.page + ' 页' : work.title,
      category, description: work.description,
      aspect: photo.width / photo.height, imageUrl: photo.src, thumbUrl: photo.thumb ?? photo.src,
    } satisfies Photo,
  })));
}

export function CoursePhotoWall({ category, items, onPreview }: {
  category: string;
  items: PortfolioWork[];
  onPreview: (work: PortfolioWork, page?: number) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [mounted, setMounted] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const spreadPhotos = category === '六年级奥数';
  const photos = useMemo(() => collectPhotos(items, category), [items, category]);
  const picks = useMemo(() => {
    if (spreadPhotos) {
      // Interleave the lessons by slide number so adjacent tiles vary by topic.
      return [...photos].sort((a, b) => (a.page ?? 1) - (b.page ?? 1)).map(photo => photo.entry);
    }
    const covers = photos.filter(photo => !photo.page);
    const pages = photos.filter(photo => photo.page);
    const coverLimit = pages.length ? 8 : 12;
    const htmlCovers = category === 'HTML PPT' ? [] : covers.filter(photo => photo.work.tag === 'HTML PPT');
    const selectedHtmlCovers = htmlCovers.slice(0, coverLimit);
    const otherCovers = covers.filter(photo => !htmlCovers.includes(photo));
    const selectedCovers = [
      ...selectedHtmlCovers,
      ...sample(otherCovers, coverLimit - selectedHtmlCovers.length),
    ];
    return [...selectedCovers, ...sample(pages, 12 - selectedCovers.length)].map(photo => photo.entry);
  }, [category, photos, spreadPhotos]);

  useEffect(() => {
    // The browser can expand the native details before React handles toggles.
    if (detailsRef.current?.open) setShowAll(true);
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setMounted(true);
      observer.disconnect();
    }, { rootMargin: '90% 0px' });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  if (!picks.length) return null;
  return (
    <>
      <div className="course-gravity-stage" ref={stageRef}>
        {mounted && (
          <GravityWall photos={picks as [Photo, ...Photo[]]} spreadPhotos={spreadPhotos} scrollReveal label={category + '照片墙'}
            onOpenWork={photo => {
              const selected = photos.find(item => item.entry.slug === photo.slug);
              if (selected) onPreview(selected.work, selected.page);
            }} />
        )}
      </div>
      <details className="course-gravity-all" ref={detailsRef} onToggle={event => {
        setShowAll(event.currentTarget.open);
        ScrollTrigger.refresh(true);
      }}>
        <summary>全部画面 <span>{photos.length} 张</span></summary>
        {showAll && <PhotoGrid items={items} onPreview={onPreview} />}
      </details>
    </>
  );
}

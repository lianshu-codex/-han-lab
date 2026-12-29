'use client';

import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Adapted from Codrops' MIT-licensed upstream/js/index.js.txt.
 * See licenses/codrops/staggered3-dgrid-animations.txt and the dependency notices.
 * ScrollTrigger scrubs against distance, so a 0.5× rate uses a 2× scroll interval.
 */
const scrollRate = .5;

export function usePortfolioMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = root.current;
    if (!page) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia(page);

    const motionQuery = '(prefers-reduced-motion: no-preference)';
    media.add({
      motion: motionQuery,
      wide: '(min-width: 1041px)',
      compact: '(max-width: 700px)',
      medium: '(min-width: 701px) and (max-width: 1040px)',
    }, context => {
      if (!context.conditions?.motion) return;
      const viewport = () => document.documentElement.clientHeight;
      const extraScroll = (distance: number) => distance * (1 / scrollRate - 1);

      // Original two-sided 3D entrance/exit timeline and internal image stretch.
      page.querySelectorAll<HTMLElement>('[data-grid-style="feature"] .archive-image-wrap').forEach(wrap => {
        const image = wrap.querySelector('img')!;
        const direction = wrap.getBoundingClientRect().left + wrap.offsetWidth / 2 < window.innerWidth / 2 ? -1 : 1;
        const halfExtra = () => (1.35 * viewport() + wrap.offsetHeight) * (1 / scrollRate - 1) / 2;
        gsap.timeline({ scrollTrigger: {
          trigger: wrap,
          start: () => 'top bottom+=' + (.1 * viewport() + halfExtra()) + 'px',
          end: () => 'bottom top-=' + (.25 * viewport() + halfExtra()) + 'px',
          scrub: true,
        } })
          .from(wrap, {
            startAt: { filter: 'blur(0px) brightness(100%) contrast(100%)' },
            z: 480, rotateX: 85, rotateY: -28 * direction, rotateZ: -16 * direction,
            xPercent: 90 * direction, skewX: 30 * direction, yPercent: 180,
            filter: 'blur(7px) brightness(0%) contrast(400%)', ease: 'sine',
          })
          .to(wrap, {
            z: 480, rotateX: -78, rotateY: 24 * direction, rotateZ: 12 * direction,
            xPercent: 55 * direction, skewX: -24 * direction, yPercent: -45,
            filter: 'blur(4px) brightness(0%) contrast(500%)',
            ease: 'sine.in',
          })
          .from(image, { scaleY: 2.2, ease: 'sine' }, 0)
          .to(image, { scaleY: 2.2, ease: 'sine.in' }, '>');
      });

      // Original center-first column stagger, restarted for each group of photos.
      page.querySelectorAll<HTMLElement>('[data-grid-style="full"]').forEach(grid => {
        const items = Array.from(grid.querySelectorAll<HTMLElement>('.archive-tile'));
        const columns = Number(getComputedStyle(grid).getPropertyValue('--archive-columns')) || 4;
        const middle = Math.floor(columns / 2);
        for (let col = 0; col < columns; col++) {
          const column = items.filter((_, index) => index % columns === col);
          if (!column.length) continue;
          gsap.timeline({ scrollTrigger: {
            trigger: grid,
            start: () => 'top bottom+=' + extraScroll((grid.offsetHeight + viewport()) / 2) + 'px',
            end: 'center center',
            scrub: true,
          } })
            .from(column, {
              yPercent: 650, z: -420, rotateX: 65,
              rotateY: (col - (columns - 1) / 2) * 16,
              rotation: (col - (columns - 1) / 2) * 6,
              xPercent: (col - (columns - 1) / 2) * 24,
              scale: .75, transformOrigin: '50% 0%',
              opacity: 0, delay: Math.abs(col - middle) * .2, ease: 'sine',
            })
            .from(column.map(item => item.querySelector('img')), { transformOrigin: '50% 0%', ease: 'sine' }, 0);
        }
      });

    });

    return () => media.revert();
  }, [root]);
}

'use client';

import { MotionConfig } from 'motion/react';
import Image from 'next/image';
import { useSyncExternalStore } from 'react';
import SimpleMarquee from '@/components/fancy/simple-marquee/fancy/components/blocks/simple-marquee';

export type HomePortfolioCard = {
  id?: string;
  title: string;
  cover: string;
  href: string;
  extra?: { label: string; href: string };
};

export type HomePortfolioRow = {
  label: string;
  category?: string;
  cards: HomePortfolioCard[];
};

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(update: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener('change', update);
  return () => preference.removeEventListener('change', update);
}

function getReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function PortfolioRow({ row, direction }: { row: HomePortfolioRow; direction: 'left' | 'right' }) {
  const isProjectRow = !row.category;

  const renderCards = (copy = false) => (
    <ul
      className="course-card-list"
      aria-label={isProjectRow ? row.label : row.label + '精选课件'}
      aria-hidden={copy || undefined}
    >
      {row.cards.map(({ id, title, cover, href, extra }) => (
        <li className={isProjectRow ? 'project-course-item' : undefined} data-project={id} key={href}>
          <a className="course-card" href={href} tabIndex={copy ? -1 : undefined}>
            <Image src={cover} alt="" width={768} height={432} unoptimized />
            <span>{title}</span>
          </a>
          {extra && (
            <a className="project-extra-link" href={extra.href} tabIndex={copy ? -1 : undefined}>
              {extra.label}
            </a>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={isProjectRow ? 'course-row project-course-row' : 'course-row'}
      id={isProjectRow ? 'portfolio' : undefined}
    >
      {isProjectRow && (
        <>
          <span className="project-track-anchor" id="ceiling" aria-hidden="true" />
          <span className="project-track-anchor" id="roll-call" aria-hidden="true" />
        </>
      )}
      <h3>{row.label}</h3>
      <div className="course-row-window">
        <SimpleMarquee
          className="course-track"
          baseVelocity={20 / row.cards.length}
          direction={direction}
          repeat={isProjectRow ? 3 : 2}
          slowdownOnHover
          slowDownFactor={0.1}
          slowDownSpringConfig={{ damping: 60, stiffness: 300 }}
          useScrollVelocity
          scrollAwareDirection
          renderCopy={() => renderCards(true)}
        >
          {renderCards()}
        </SimpleMarquee>
      </div>
    </div>
  );
}

export function HomePortfolioMarquee({ rows }: { rows: HomePortfolioRow[] }) {
  const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, getReducedMotion, () => false);

  return (
    <div className="course-gallery" data-motion={reducedMotion ? 'manual' : 'auto'}>
      <MotionConfig isStatic={reducedMotion}>
        {rows.map((row, index) => (
          <PortfolioRow key={row.label} row={row} direction={index % 2 === 0 ? 'left' : 'right'} />
        ))}
      </MotionConfig>
    </div>
  );
}

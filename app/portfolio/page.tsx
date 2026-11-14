'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { WorkList } from './WorkList';
import { apps, agents, games } from './web-works';
import { StarfieldBackground } from '../../components/upstream/StarfieldBackground';
import { SiteHeader } from '../../components/SiteHeader';
import { SiteFooter } from '../../components/SiteFooter';
import { pptGroups } from './teaching-works';
import type { PortfolioWork } from './work-types';

const pptCount = Object.values(pptGroups).reduce(
  (total, items) => total + items.length,
  0,
);
const pptCategories = Object.keys(pptGroups);
const portfolioWorks = [...apps, ...agents, ...games, ...Object.values(pptGroups).flat()];

export default function PortfolioPage() {
  const [preview, setPreview] = useState<
    (PortfolioWork & { href: string }) | null
  >(null);
  const category = useSearchParams().get('category');
  const pptCategory = category && Object.hasOwn(pptGroups, category) ? category : 'C++';
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingPreview = useRef(false);
  useEffect(() => {
    const syncLocation = () => {
      closingPreview.current = false;
      const work = portfolioWorks.find((item) => item.href === window.history.state?.portfolioPreview);
      setPreview(work?.href ? { ...work, href: work.href } : null);
    };
    syncLocation();
    window.addEventListener('popstate', syncLocation);
    return () => window.removeEventListener('popstate', syncLocation);
  }, []);
  const selectCategory = (category: string) => {
    if (category === pptCategory) return;
    const url = new URL(window.location.href);
    url.searchParams.set('category', category);
    url.hash = 'ppt';
    window.history.pushState(window.history.state, '', url);
  };
  const openPreview = (item: PortfolioWork) => {
    if (!item.href || closingPreview.current) return;
    const updateHistory = window.history.state?.portfolioPreview
      ? window.history.replaceState.bind(window.history)
      : window.history.pushState.bind(window.history);
    updateHistory(
      { ...window.history.state, portfolioPreview: item.href },
      '',
      window.location.href,
    );
    setPreview({ ...item, href: item.href });
  };
  const closePreview = useCallback(() => {
    if (closingPreview.current) return;
    closingPreview.current = !!window.history.state?.portfolioPreview;
    if (closingPreview.current) {
      // Iframe history can consume Back without a parent popstate; dismiss the marker explicitly.
      const state = { ...window.history.state };
      delete state.portfolioPreview;
      window.history.replaceState(state, '', window.location.href);
    }
    setPreview(null);
  }, []);
  useEffect(() => {
    if (!preview) {
      if (closingPreview.current) {
        closingPreview.current = false;
        window.history.back();
      }
      return;
    }
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    dialog?.showModal();
    const closeFromBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) closePreview();
    };
    dialog?.addEventListener('mousedown', closeFromBackdrop);
    return () => {
      dialog?.removeEventListener('mousedown', closeFromBackdrop);
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus();
    };
  }, [preview, closePreview]);

  return (
    <>
      <StarfieldBackground />
      <SiteHeader active="/portfolio" />
      <main className="layout portfolio-page">
        <header className="portfolio-intro">
          <p className="eyebrow">
            <span className="dot" /> HAND LAB ARCHIVE
          </p>
          <h1 className="name-aberration" data-text="作品集">
            作品集
          </h1>
          <p>
            课堂工具、互动游戏与教学课件。网页作品可在线体验，课件可以下载。
          </p>
        </header>
        <section className="portfolio-section" id="apps">
          <div className="section-heading">
            <div>
              <span>01</span>
              <h2 className="title-aberration" data-text="应用">
                应用
              </h2>
            </div>
            <b>{apps.length}</b>
          </div>
          <WorkList items={apps} onPreview={openPreview} />
        </section>
        <section className="portfolio-section" id="agents">
          <div className="section-heading">
            <div>
              <span>02</span>
              <h2 className="title-aberration" data-text="Agent">
                Agent
              </h2>
            </div>
            <b>{agents.length}</b>
          </div>
          <WorkList items={agents} onPreview={openPreview} />
        </section>
        <section className="portfolio-section" id="games">
          <div className="section-heading">
            <div>
              <span>03</span>
              <h2 className="title-aberration" data-text="小游戏">
                小游戏
              </h2>
            </div>
            <b>{games.length}</b>
          </div>
          <WorkList items={games} onPreview={openPreview} />
        </section>
        <section className="portfolio-section" id="ppt">
          <div className="section-heading">
            <div>
              <span>04</span>
              <h2 className="title-aberration" data-text="PPT">
                PPT
              </h2>
            </div>
            <b>{pptCount}</b>
          </div>
          <div className="ppt-tabs" role="tablist" aria-label="PPT 分类">
            {pptCategories.map((category, index) => (
              <button
                className={pptCategory === category ? 'selected' : ''}
                type="button"
                id={`ppt-tab-${index}`}
                onClick={() => selectCategory(category)}
                onKeyDown={(event) => {
                  let nextIndex: number;
                  if (event.key === 'ArrowRight') nextIndex = (index + 1) % pptCategories.length;
                  else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + pptCategories.length) % pptCategories.length;
                  else if (event.key === 'Home') nextIndex = 0;
                  else if (event.key === 'End') nextIndex = pptCategories.length - 1;
                  else return;
                  event.preventDefault();
                  selectCategory(pptCategories[nextIndex]);
                  document.getElementById(`ppt-tab-${nextIndex}`)?.focus();
                }}
                role="tab"
                aria-selected={pptCategory === category}
                aria-controls="ppt-panel"
                tabIndex={pptCategory === category ? 0 : -1}
                key={category}
              >
                {category}
                <span>{pptGroups[category].length}</span>
              </button>
            ))}
          </div>
          <div id="ppt-panel" role="tabpanel" aria-labelledby={`ppt-tab-${pptCategories.indexOf(pptCategory)}`}>
            <WorkList items={pptGroups[pptCategory]} onPreview={openPreview} />
          </div>
        </section>
      </main>
      <SiteFooter />
      {preview && (
        <dialog
          ref={dialogRef}
          className="preview-backdrop"
          onCancel={(event) => {
            event.preventDefault();
            closePreview();
          }}
          aria-label={`${preview.title} 网页预览`}
        >
          <div className="preview-window">
            <header>
              <button className="preview-back" onClick={closePreview}>
                ← 返回作品集
              </button>
              <div className="preview-title">
                <span>{preview.tag} · 网页预览</span>
                <strong>{preview.title}</strong>
              </div>
              <div className="preview-tools">
                <a
                  href={`/portfolio/viewer?src=${encodeURIComponent(preview.href)}&title=${encodeURIComponent(preview.title)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  独立预览
                </a>
                <button
                  className="preview-close"
                  onClick={closePreview}
                  aria-label="关闭预览"
                >
                  ×
                </button>
              </div>
            </header>
            <iframe
              src={preview.href}
              title={`${preview.title} 网页预览`}
              allow="fullscreen"
              allowFullScreen
            />
          </div>
        </dialog>
      )}
    </>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CoursePhotoWall } from './CoursePhotoWall';
import { usePortfolioMotion } from '../../components/codrops/staggered3-dgrid-animations/portfolio-motion';
import './photo-archive.css';
import { agents } from './web-works';
import { WorkflowShowcase } from './workflow-showcase';
import { AiProjectShowcases } from './ai-project-showcase';
import './ai-project-showcase.css';
import { SiteHeader } from '../../components/SiteHeader';
import { StarfieldBackground } from '../../components/upstream/StarfieldBackground';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteChapterRail, type PageChapter } from '../../components/SiteChapterRail';
import { pptGroups } from './teaching-works';
import type { PortfolioWork } from './work-types';

const courseGroups = Object.entries(pptGroups);
const allCourses = Object.values(pptGroups).flat();
const courseGroupId = (category: string) => 'ppt-' + category.replaceAll(' ', '-');

const portfolioWorks = [...agents, ...allCourses];
const chapters: PageChapter[] = [
  { id: 'top', title: '作品集' },
  { id: 'ppt', title: '教学课件' },
  { id: 'workflow', title: '教师备课工作流' },
  { id: 'agents', title: 'AI 学习助手' },
  { id: 'open-source', title: 'Ceiling' },
  { id: 'contact', title: '联系我' },
];

export default function PortfolioPage() {
  const [preview, setPreview] = useState<
    (PortfolioWork & { href: string; page?: number }) | null
  >(null);
  const archiveRef = useRef<HTMLElement>(null);
  usePortfolioMotion(archiveRef);
  useEffect(() => {
    // Category links from the homepage and viewer still lead to the matching group.
    const category = new URLSearchParams(window.location.search).get('category');
    if (category) document.getElementById(courseGroupId(category))?.scrollIntoView({ behavior: 'instant' });
  }, []);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingPreview = useRef(false);
  useEffect(() => {
    const syncLocation = () => {
      closingPreview.current = false;
      const work = portfolioWorks.find((item) => item.href === window.history.state?.portfolioPreview);
      setPreview(work?.href ? { ...work, href: work.href, page: window.history.state?.portfolioPage } : null);
    };
    syncLocation();
    window.addEventListener('popstate', syncLocation);
    return () => window.removeEventListener('popstate', syncLocation);
  }, []);
  const openPreview = (item: PortfolioWork, page?: number) => {
    if (!item.href || closingPreview.current) return;
    const updateHistory = window.history.state?.portfolioPreview
      ? window.history.replaceState.bind(window.history)
      : window.history.pushState.bind(window.history);
    updateHistory(
      { ...window.history.state, portfolioPreview: item.href, portfolioPage: page },
      '',
      window.location.href,
    );
    setPreview({ ...item, href: item.href, page });
  };
  const closePreview = useCallback(() => {
    if (closingPreview.current) return;
    closingPreview.current = !!window.history.state?.portfolioPreview;
    if (closingPreview.current) {
      // Iframe history can consume Back without a parent popstate; dismiss the marker explicitly.
      const state = { ...window.history.state };
      delete state.portfolioPreview;
      delete state.portfolioPage;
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
      <SiteChapterRail chapters={chapters} label="作品集" />
      <main id="main-content" tabIndex={-1} className="photo-archive" ref={archiveRef}>
        <header className="archive-hero" id="top">
          <h1>作品集</h1>
          <nav className="archive-nav" aria-label="作品集章节">
            {chapters.slice(1, -1).map(({ id, title }) => (
              <a key={id} href={'#' + id}>{title}</a>
            ))}
          </nav>
        </header>
        <section className="archive-section" id="ppt">
          <header className="archive-section-header">
            <h2>教学课件</h2>
            <p>全部 {allCourses.length} 个课件</p>
          </header>
          {courseGroups.map(([label, items]) => (
            <div className="archive-course-group" id={courseGroupId(label)} key={label}>
              <h3>{label}</h3>
              <CoursePhotoWall category={label} items={items} onPreview={openPreview} />
            </div>
          ))}
        </section>
        <WorkflowShowcase />
        <AiProjectShowcases onOpenAssistant={() => openPreview(agents[0])} />
        <div className="archive-end"><a href="#top">返回页首</a></div>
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
                <strong>{preview.title}{preview.page ? ' · 第 ' + preview.page + ' 页' : ''}</strong>
              </div>
              <div className="preview-tools">
                {preview.source && <a href={preview.source} target="_blank" rel="noreferrer">开源源码</a>}
                {preview.download && <a href={preview.download} download>{preview.downloadLabel ?? '下载作品'}</a>}
                {preview.attachments?.map(attachment => <a key={attachment.href} href={attachment.href} download>{attachment.label}</a>)}
                <a
                  href={`/portfolio/viewer?src=${encodeURIComponent(preview.href)}&title=${encodeURIComponent(preview.title)}${preview.page ? '&page=' + preview.page : ''}`}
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
              src={preview.page ? preview.href + '#page=' + preview.page : preview.href}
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

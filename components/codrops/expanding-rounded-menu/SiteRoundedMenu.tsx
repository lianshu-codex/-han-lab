'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent } from 'react';
import { workUrl } from '../../../app/lab-content';
import './site-rounded-menu.css';

type MenuGroup = {
  title: string;
  links: readonly (readonly [label: string, href: string])[];
};

type MenuSection = {
  label: string;
  href: string;
  groups: readonly MenuGroup[];
};

const ppt = (category: string) => `/portfolio?category=${encodeURIComponent(category)}#ppt`;

const sections: readonly MenuSection[] = [
  {
    label: '首页',
    href: '/',
    groups: [
      { title: '实验室', links: [['关于 Hand Lab', '/#about'], ['联系方式', '/#contact']] },
      { title: '首页展区', links: [['个人经历', '/#experience'], ['作品集', '/#courses'], ['简历预览', '/#resume-preview']] },
    ],
  },
  {
    label: '研究',
    href: '/research',
    groups: [
      { title: '研究手记', links: [['相信AI、投资AI、拥抱AI', '/research#page-intro']] },
    ],
  },
  {
    label: '作品集',
    href: '/portfolio',
    groups: [
      { title: '编程课件', links: [['Python PPT', ppt('Python')], ['C++ PPT', ppt('C++')], ['互动 HTML PPT', ppt('HTML PPT')]] },
      { title: '数学思维', links: ['二', '三', '四', '五'].map((grade) => [`${grade}年级奥数`, ppt(`${grade}年级奥数`)] as const) },
      {
        title: '项目',
        links: [
          ['教师备课工作流', '/portfolio#workflow'],
          ['课堂点名', '/#roll-call'],
          ['作业辅导助手', workUrl('/portfolio/agents/homework-agent/index.html', '作业辅导助手')],
          ['Ceiling 开源贡献', '/portfolio#open-source'],
        ],
      },
    ],
  },
  {
    label: '简历',
    href: '/resume',
    groups: [
      { title: '个人简历', links: [['查看简历', '/resume#resume-pdf']] },
      { title: '联系', links: [['联系方式', '/#contact']] },
    ],
  },
];

function SectionLinks({ groups, onFollow }: { groups: readonly MenuGroup[]; onFollow: () => void }) {
  return (
    <div className="hl-mega-columns" style={{ '--menu-columns': groups.length } as CSSProperties}>
      {groups.map(({ title, links }) => (
        <div className="hl-mega-group" key={title}>
          <h2>{title}</h2>
          <ul>
            {links.map(([label, href]) => <li key={href}><a href={href} onClick={onFollow}>{label}</a></li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function SiteRoundedMenu({ active }: { active: string }) {
  const id = useId();
  const desktop = useRef<HTMLElement>(null);
  const mobile = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(active);

  function cancelClose() {
    window.clearTimeout(closeTimer.current);
  }

  function closeMenus() {
    cancelClose();
    setOpenSection(null);
    setMobileOpen(false);
  }

  function closeAfterPointerLeaves(item: HTMLElement) {
    cancelClose();
    if (item.querySelector('a:focus-visible')) return;
    closeTimer.current = window.setTimeout(() => setOpenSection(null), 150);
  }

  function onBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) closeMenus();
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLAnchorElement>, href: string) {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    cancelClose();
    setOpenSection(href);
    const panel = event.currentTarget.nextElementSibling;
    window.requestAnimationFrame(() => panel?.querySelector<HTMLElement>('a')?.focus());
  }

  useEffect(() => {
    function onOutsidePointerDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Node && !desktop.current?.contains(target) && !mobile.current?.contains(target)) {
        closeMenus();
      }
    }

    function onEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || (!openSection && !mobileOpen)) return;
      event.preventDefault();
      const focused = document.activeElement;
      if (focused instanceof HTMLElement) {
        if (mobile.current?.contains(focused)) {
          mobile.current.querySelector<HTMLElement>('.hl-mega-mobile-trigger')?.focus();
        } else {
          focused.closest('.hl-mega-item')?.querySelector<HTMLElement>('.hl-mega-trigger')?.focus();
        }
      }
      closeMenus();
    }

    const mobileQuery = window.matchMedia('(max-width: 720px), (hover: none)');
    document.addEventListener('pointerdown', onOutsidePointerDown);
    document.addEventListener('keydown', onEscape);
    mobileQuery.addEventListener('change', closeMenus);
    return () => {
      document.removeEventListener('pointerdown', onOutsidePointerDown);
      document.removeEventListener('keydown', onEscape);
      mobileQuery.removeEventListener('change', closeMenus);
    };
  }, [openSection, mobileOpen]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <>
      <nav className="hl-mega-nav" aria-label="主导航" ref={desktop} onBlur={onBlur}>
        {sections.map(({ label, href, groups }, index) => {
          const expanded = openSection === href;
          const panelId = `${id}-desktop-${index}`;
          return (
            <div
              className="hl-mega-item"
              key={href}
              onPointerEnter={(event) => {
                if (event.pointerType === 'touch') return;
                cancelClose();
                setOpenSection(href);
              }}
              onPointerLeave={(event) => closeAfterPointerLeaves(event.currentTarget)}
            >
              <a
                className="hl-mega-trigger"
                href={href}
                data-active={active === href}
                aria-current={active === href ? 'page' : undefined}
                aria-expanded={expanded}
                aria-controls={panelId}
                onFocus={(event) => {
                  if (!event.currentTarget.matches(':focus-visible')) return;
                  cancelClose();
                  setOpenSection(href);
                }}
                onKeyDown={(event) => onTriggerKeyDown(event, href)}
                onClick={closeMenus}
              >
                <span>{label}</span>
              </a>
              <div className="hl-mega-panel" id={panelId} data-open={expanded} inert={!expanded} aria-hidden={!expanded}>
                <div className="hl-mega-surface">
                  <SectionLinks groups={groups} onFollow={closeMenus} />
                </div>
              </div>
            </div>
          );
        })}
      </nav>
      <div className="hl-mega-mobile" ref={mobile} onBlur={onBlur}>
        <button
          className="hl-mega-mobile-trigger"
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={`${id}-mobile`}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span className="hl-mega-lines" aria-hidden="true" />
          菜单
        </button>
        <nav
          className="hl-mega-panel"
          id={`${id}-mobile`}
          aria-label="手机导航"
          data-open={mobileOpen}
          inert={!mobileOpen}
          aria-hidden={!mobileOpen}
        >
          <div className="hl-mega-surface">
            {sections.map(({ label, href, groups }, index) => {
              const expanded = mobileSection === href;
              const sectionId = `${id}-mobile-${index}`;
              return (
                <div className="hl-mega-mobile-section" key={href}>
                  <div className="hl-mega-mobile-row">
                    <a href={href} aria-current={active === href ? 'page' : undefined} onClick={closeMenus}>{label}</a>
                    <button
                      type="button"
                      aria-label={`${expanded ? '收起' : '展开'}${label}栏目`}
                      aria-expanded={expanded}
                      aria-controls={sectionId}
                      onClick={() => setMobileSection(expanded ? '' : href)}
                    >
                      <span className="hl-mega-chevron" aria-hidden="true" />
                    </button>
                  </div>
                  <div id={sectionId} hidden={!expanded}>
                    <SectionLinks groups={groups} onFollow={closeMenus} />
                  </div>
                </div>
              );
            })}
          </div>
        </nav>
      </div>
    </>
  );
}

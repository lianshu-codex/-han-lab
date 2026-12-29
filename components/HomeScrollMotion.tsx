'use client';

import { useEffect } from 'react';

function startMotion(root: HTMLElement) {
  const reveals = new Map<Element, Animation>();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        reveals.get(entry.target)?.play();
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

  const elements = root.querySelectorAll(
    '.lab-section-heading, .lab-reading-intro',
  );

  for (const element of elements) {
    const animation = element.animate([
      { opacity: 0, transform: 'translateY(16px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], {
      duration: 520,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'backwards',
    });
    animation.pause();
    reveals.set(element, animation);
    observer.observe(element);
  }

  const revealCourseFocus = (target: EventTarget | null) => {
    if (target instanceof HTMLElement && target.matches(':is(.course-card, .project-extra-link):focus-visible')) {
      target.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' });
    }
  };
  revealCourseFocus(document.activeElement);

  // Keyboard navigation must reveal focused links even before their scroll trigger fires.
  const revealFocus = (event: FocusEvent) => {
    revealCourseFocus(event.target);
    for (const [element, animation] of reveals) {
      if (event.target instanceof Node && element.contains(event.target)) {
        animation.finish();
        observer.unobserve(element);
      }
    }
  };
  root.addEventListener('focusin', revealFocus);

  return () => {
    observer.disconnect();
    for (const animation of reveals.values()) animation.cancel();
    root.removeEventListener('focusin', revealFocus);
  };
}

export function HomeScrollMotion() {
  useEffect(() => {
    const root = document.getElementById('home');
    if (!root || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stopMotion: (() => void) | undefined;
    const updatePreference = () => {
      stopMotion?.();
      stopMotion = preference.matches ? undefined : startMotion(root);
    };
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => {
      preference.removeEventListener('change', updatePreference);
      stopMotion?.();
    };
  }, []);

  return null;
}


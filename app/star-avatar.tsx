'use client';

import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { starFlight } from './star-flight';

const colors = ['#ffae24', '#ffd338', '#69d6ff', '#ffbd36', '#9b9bff', '#ff9475'];

export function StarAvatar({ children }: { children: ReactNode }) {
  const particles = useRef(new Set<HTMLElement>());
  useEffect(() => {
    const active = particles.current;
    return () => {
      active.forEach(star => star.remove());
      active.clear();
    };
  }, []);

  function shower(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = reduced ? 10 : width < 600 ? 23 : 32;
    const active = particles.current;
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'avatar-spark';
      star.setAttribute('aria-hidden', 'true');
      const radius = 5 + Math.random() * (width < 600 ? 7 : 11);
      star.style.width = star.style.height = radius * 2 + 'px';
      star.style.color = colors[i % colors.length];
      document.body.appendChild(star);
      active.add(star);
      const theta = (i + Math.random()) * Math.PI * 2 / count;
      const speed = (width < 600 ? 180 : 260) + Math.random() * 310;
      const spin = (Math.random() - .5) * 12;
      const dx = Math.cos(theta);
      const dy = Math.sin(theta);
      const transform = (point: { x: number; y: number; angle: number }) =>
        `translate(${point.x - radius}px, ${point.y - radius}px) rotate(${point.angle}rad)`;
      let flightTime = 0;
      if (reduced) {
        star.style.transform = transform({ x: x + dx * 45, y: y + dy * 45, angle: theta });
      } else {
        const flight = starFlight(x, y, speed * dx, speed * dy - 285, radius, width, height, spin);
        flightTime = flight.duration;
        // Keep just the resting pose once the flight finishes, releasing its keyframes.
        star.style.transform = transform(flight.frames[flight.frames.length - 1]);
        star.animate(flight.frames.map(point => ({ transform: transform(point) })), flightTime);
      }
      // Each star expires on its own schedule, independent of subsequent clicks.
      const animation = star.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: flightTime + 6000 + Math.random() * 3000,
        duration: 2500,
        easing: 'ease-in-out',
        fill: 'forwards',
      });
      animation.oncancel = animation.onfinish = () => {
        star.remove();
        active.delete(star);
      };
    }
  }

  return <button type="button" className="lab-porthole" onClick={shower}
    aria-label="少卿的橘猫头像，点击洒出星星">{children}</button>;
}

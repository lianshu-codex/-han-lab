'use client';

import Text3DFlip from '@/components/podie/magicui--text-3d-flip-demo/components/ui/text-3d-flip';

const phrases = ['相信AI、', '投资AI、', '拥抱AI'];
const transition = { type: 'spring', damping: 25, stiffness: 160 } as const;

export function ResearchMotto() {
  return (
    <h1 id="research-title" aria-label={phrases.join('')} className="research-title">
      {phrases.map(phrase => (
        <Text3DFlip
          key={phrase}
          as="button"
          className="research-wordmark"
          flipTextClassName="research-flip-face"
          rotateDirection="top"
          staggerDuration={0.035}
          staggerFrom="first"
          transition={transition}
        >
          {phrase}
        </Text3DFlip>
      ))}
    </h1>
  );
}

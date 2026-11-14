'use client';

import Image from 'next/image';
import { useVisibleDemo } from './use-visible-demo';

export function CeilingDemo({ poster, video }: { poster: string; video: string }) {
  const { container, playing } = useVisibleDemo();

  return (
    <div className="ceiling-video-frame" ref={container} aria-hidden="true">
      {playing ? (
        <video src={video} poster={poster} autoPlay loop muted playsInline preload="metadata" width={1080} height={720} />
      ) : (
        <Image src={poster} alt="" width={1080} height={720} unoptimized />
      )}
    </div>
  );
}

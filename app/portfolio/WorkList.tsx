import Image from 'next/image';
import type { PortfolioWork } from './work-types';
import { getWorkThumbnail } from './preview-thumbnails';

export function WorkList({
  items,
  onPreview,
}: {
  items: PortfolioWork[];
  onPreview: (item: PortfolioWork) => void;
}) {
  return (
    <div className="work-list">
      {items.map((item) => {
        const thumbnail = getWorkThumbnail(item);
        return (
          <article
            className={`work-row${item.featured ? ' work-row-featured' : ''}`}
            key={item.href ?? item.download ?? item.title}
          >
            {thumbnail && (
              <button
                className="work-thumb"
                onClick={() => onPreview(item)}
                aria-label={`预览 ${item.title}`}
              >
                <Image
                  src={thumbnail}
                  alt=""
                  width={320}
                  height={180}
                  unoptimized
                  loading="lazy"
                />
              </button>
            )}
            <div className="work-copy">
              <div className="work-kicker">
                <span>{item.tag}</span>
                {item.meta && <small>{item.meta}</small>}
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <div className="work-actions">
              {item.href && (
                <button onClick={() => onPreview(item)}>
                  {(item.previewLabel ?? '网页预览').replace(/\s*↗$/, '')}
                </button>
              )}
              {item.source && (
                <a href={item.source} target="_blank" rel="noreferrer">
                  开源源码
                </a>
              )}
              {item.download && (
                <a href={item.download} download>
                  {item.downloadLabel ?? '下载文件'}
                </a>
              )}
              {item.attachments?.map((attachment) => (
                <a href={attachment.href} download key={attachment.href}>
                  {attachment.label}
                </a>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}

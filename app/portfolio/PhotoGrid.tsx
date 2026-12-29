import photos from './photo-archive.json';
import type { PortfolioWork } from './work-types';

type Photo = (typeof photos)[number];
const byWork = new Map<string, Photo[]>();
for (const photo of photos) {
  const group = byWork.get(photo.work);
  if (group) group.push(photo);
  else byWork.set(photo.work, [photo]);
}

export function getWorkPhotos(work: PortfolioWork) {
  return byWork.get(work.href ?? '') ?? [];
}

type Entry = { photo: Photo; work?: PortfolioWork };

export function PhotoGrid({ items, feature, ceiling, onPreview }: {
  items?: PortfolioWork[];
  feature?: boolean;
  ceiling?: boolean;
  onPreview?: (item: PortfolioWork, page?: number) => void;
}) {
  const entries: Entry[] = ceiling
    ? (byWork.get('ceiling') ?? []).map(photo => ({ photo }))
    : (items ?? []).flatMap(work => getWorkPhotos(work).map(photo => ({ work, photo })));
  const batches = Array.from({ length: Math.ceil(entries.length / 20) }, (_, index) =>
    entries.slice(index * 20, index * 20 + 20),
  );

  return batches.map(batch => (
    <div className={feature ? 'archive-grid archive-grid-feature' : 'archive-grid archive-grid-full'}
      data-grid-style={feature ? 'feature' : 'full'} key={batch[0].photo.src}>
      {batch.map(({ photo, work }) => {
        const title = photo.caption ?? work?.title ?? '';
        const label = photo.page ? title + ' · 第 ' + photo.page + ' 页' : title;
        const image = <img src={photo.thumb ?? photo.src} width={photo.width} height={photo.height}
          alt={label} decoding="async" loading={feature ? 'eager' : 'lazy'} />;
        return (
          <article className="archive-tile work-row" key={photo.src}>
            <div className="archive-image-wrap">
              {work ? <button type="button" aria-label={'预览 ' + label} onClick={() => onPreview?.(work, photo.page)}>
                {image}
              </button> : <a href={photo.src} target="_blank" rel="noreferrer" aria-label={'查看大图 ' + label}>{image}</a>}
            </div>
            <div className="archive-tile-info">
              <div>
                <span className="archive-tile-meta">{photo.page ? '第 ' + photo.page + ' 页' : work?.tag ?? 'Ceiling'}</span>
                <h3>{title}</h3>
              </div>
              <div className="work-actions archive-actions">
                {work && <button type="button" onClick={() => onPreview?.(work, photo.page)} aria-label={'打开 ' + label}>↗</button>}
                {work?.download && !photo.page && <a href={work.download} download aria-label={'下载 ' + title}>↓</a>}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  ));
}

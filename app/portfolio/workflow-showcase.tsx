'use client';

import Image from 'next/image';
import { useState } from 'react';
import CardsSlider from '@/components/podie/uitripled--cards-slider/demo';
import { workflowFeatures } from './workflow-features';
import { workflow } from './workflow';

const detailsId = 'workflow-feature-details';

export function WorkflowShowcase() {
  const { assets, repository, title } = workflow;
  const [selectedId, setSelectedId] = useState(workflowFeatures[0].id);
  const feature = workflowFeatures.find(({ id }) => id === selectedId) ?? workflowFeatures[0];

  return (
    <section className="archive-section workflow-showcase" id="workflow" aria-labelledby="workflow-title">
      <header className="archive-section-header workflow-heading">
        <div>
          <h2 id="workflow-title">{title}</h2>
          <p>从教学大纲到可离线投影的 HTML 课件和可编辑 Word 练习。</p>
        </div>
        <a className="lab-text-link" href={repository}>查看 GitHub 仓库</a>
      </header>

      <CardsSlider items={workflowFeatures} selectedId={selectedId} detailsId={detailsId}
        label="浏览工作流功能" onSelect={setSelectedId} />

      <p className="sr-only" role="status">当前功能：{feature.title}</p>
      <article className="workflow-detail" id={detailsId} aria-labelledby="workflow-feature-title">
        <div className="workflow-detail-copy">
          <h3 id="workflow-feature-title">{feature.title}</h3>
          <p>{feature.intro}</p>
          <ul className="workflow-detail-steps">
            {feature.steps.map((step) => <li key={step}>{step}</li>)}
          </ul>
          <ul className="project-links">
            {feature.links.map(({ label, href, download }) => (
              <li key={label}>
                <a className="lab-text-link" href={href} download={download}
                  target={download ? undefined : '_blank'} rel={download ? undefined : 'noreferrer'}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {feature.visuals && (
          <div className="workflow-detail-visuals" data-pair={feature.visuals.length > 1}>
            {feature.visuals.map(({ file, alt, width, height }) => (
              <a key={file} href={assets + '/' + file} target="_blank" rel="noreferrer">
                <Image src={assets + '/' + file} width={width} height={height} alt={alt} unoptimized />
              </a>
            ))}
          </div>
        )}
      </article>
    </section>
  );
}

import { workUrl } from './lab-content';
import type { HomePortfolioCard } from './home-portfolio-marquee';
import { workflow } from './portfolio/workflow';

export const homeProjects: HomePortfolioCard[] = [
  {
    id: 'ceiling',
    title: 'Ceiling',
    cover: '/portfolio/ai-projects/ceiling-overview.webp',
    href: '/portfolio#open-source',
    extra: { label: '开源贡献', href: 'https://github.com/btsouth/ceiling/pull/535' },
  },
  {
    id: 'teaching-workflow',
    title: workflow.title,
    cover: workflow.assets + '/preview-comparison.jpg',
    href: workflow.section,
    extra: { label: 'GitHub 仓库', href: workflow.repository },
  },
  {
    id: 'roll-call',
    title: '课序 · 课堂点名',
    cover: '/lab/work-demos/roll-call.jpg?v=4',
    href: workUrl('/portfolio/apps/random-roll-call.html', '课序 · 课堂点名'),
    extra: { label: '操作演示', href: '/lab/work-demos/roll-call.mp4?v=4' },
  },
  {
    id: 'ai-assistant',
    title: 'AI 解题助手',
    cover: '/portfolio/ai-projects/assistant-solution.webp',
    href: '/portfolio#agents',
  },
];

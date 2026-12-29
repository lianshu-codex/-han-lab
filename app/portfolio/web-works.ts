import type { PortfolioWork } from './work-types';

export const apps: PortfolioWork[] = [
    {
      title: "小提琴演奏",
      description: "在网页中体验小提琴演奏。",
      href: "/portfolio/apps/violin/index.html",
      tag: "应用",
      previewLabel: "在线打开"
    },
  {
    title: '课序 · 课堂点名',
    description: '管理班级与学生头像，用动画揭晓点名结果，支持投影模式。',
    href: '/portfolio/apps/random-roll-call.html',
    tag: '应用',
  },
  {
    title: '教师备课进度管理',
    description: '新建备课卡片，拖动卡片更新备课进度。',
    href: '/portfolio/apps/lesson-planner.html',
    download: '/portfolio/apps/lesson-planner.html',
    downloadLabel: '下载离线版',
    tag: '应用',
  },
  {
    title: '钢琴演示 C1–C3',
    description: '覆盖低音区的网页钢琴演示。',
    href: '/portfolio/apps/piano-c1-c3.html',
    tag: '应用',
  },
  {
    title: '钢琴演示 C3–C5',
    description: '覆盖中音区的网页钢琴演示。',
    href: '/portfolio/apps/piano-c3-c5.html',
    tag: '应用',
  },
  {
    title: '钢琴演示 C5–C8',
    description: '覆盖高音区的网页钢琴演示。',
    href: '/portfolio/apps/piano-c5-c8.html',
    tag: '应用',
  },
];

export const agents: PortfolioWork[] = [
  {
    title: '作业辅导助手',
    description:
      '支持文字、图片和代码题的像素风学习助手。站内展示前端交互界面。',
    href: '/portfolio/agents/homework-agent/index.html',
    tag: 'Agent',
    meta: '界面预览',
  },
];

export const games: PortfolioWork[] = [
    {
      title: "找茬小游戏",
      description: "对照两张插画，找出画面中的不同。",
      href: "/portfolio/games/spot-the-difference/index.html",
      tag: "小游戏",
      previewLabel: "在线打开"
    },
    {
      title: "2048 经典版",
      description: "滑动并合并数字方块。",
      href: "/portfolio/games/2048-classic/index.html",
      tag: "小游戏",
      previewLabel: "在线打开"
    },
  {
    title: '霓虹贪吃蛇',
    description: '带有霓虹视觉与即时计分的经典玩法。',
    href: '/portfolio/games/neon-snake.html',
    tag: '小游戏',
  },
  {
    title: '霓虹俄罗斯方块 · 实验版',
    description: '另一套交互与视觉实现。',
    href: '/portfolio/games/neon-tetris-lab.html',
    tag: '小游戏',
  },
  {
    title: '霓虹三合',
    description: '三枚棋子的轻量策略小游戏。',
    href: '/portfolio/games/neon-triad/index.html',
    tag: '小游戏',
  },
];

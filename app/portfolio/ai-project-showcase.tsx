'use client';

import Image from 'next/image';
import { type ReactNode, useState } from 'react';
import CardsSlider from '@/components/podie/uitripled--cards-slider/demo';
import type { SliderCard } from '@/components/podie/uitripled--cards-slider/components/uitripled/cards-slider-shadcnui';

type Feature = SliderCard & {
  intro: string;
  screenshot: { width: number; height: number; alt: string };
};

const directory = '/portfolio/ai-projects/';
const lessonVideo = 'https://www.bilibili.com/video/BV1XELLzJENX/';
const lessonSearch = 'https://search.bilibili.com/all?keyword=' + encodeURIComponent('鸡兔同笼 列表法');

const assistantFeatures: readonly Feature[] = [
  {
    id: 'assistant-api',
    title: 'API 接入',
    category: '模型问答',
    description: '提交题目、代码或截图，接入模型 API 后开始问答。',
    intro: '用户可以输入题目，附上自己的思路或上传截图。助手服务接入模型 API 后，会把题目和当前会话发给模型，再将回答排版为可阅读的讲解。站内使用示例内容展示界面。',
    image: directory + 'assistant-api.webp',
    screenshot: { width: 2528, height: 1408, alt: '像素学习站输入题目、学生答案和图片的界面' },
  },
  {
    id: 'assistant-solution',
    title: '分步解题',
    category: '题目讲解',
    description: '先看结论和卡点，再按需展开完整推导与验算。',
    intro: '助手会先给出结论和卡点。完整讲解可以展开阅读，学生也可以继续追问、索要一步提示，或让助手换一种讲法。',
    image: directory + 'assistant-solution.webp',
    screenshot: { width: 2688, height: 1512, alt: '像素学习站展开鸡兔同笼的分步推导与验算' },
  },
  {
    id: 'assistant-videos',
    title: 'B 站教学视频',
    category: '视频推荐',
    description: '遇到匹配的知识点，在解答下方展示相关教学视频。',
    intro: '匹配到精选视频后，答案下方会出现推荐卡片。可以打开原视频，也可以用当前知识点去 B 站搜索更多讲解。',
    image: directory + 'assistant-videos.webp',
    screenshot: { width: 2688, height: 1512, alt: '解答下方出现鸡兔同笼列表法的 B 站教学视频卡片' },
  },
];

const ceilingFeatures: readonly Feature[] = [
  {
    id: 'ceiling-overview',
    title: 'AI 用量总览',
    category: '用量仪表盘',
    description: '在同一个窗口查看多个 AI 工具的额度和重置时间。',
    intro: '在 Windows 仪表盘集中查看 Codex、Claude 等工具的剩余额度与重置时间。需要深入了解时，可切到对应服务的明细或查看历史记录。',
    image: directory + 'ceiling-overview.webp',
    screenshot: { width: 2048, height: 1152, alt: 'Ceiling 总览同时显示 Codex、Claude 与 DeepSeek Harness 的示例用量' },
  },
  {
    id: 'ceiling-harness',
    title: 'DeepSeek Harness 明细',
    category: '开源贡献',
    description: '查看 DeepSeek Harness 的用量统计和钱包余额。',
    intro: '我为 Ceiling 添加了 DeepSeek Harness 接入，把本地 Token 用量和官方账号的钱包余额放进同一个明细页面。这项贡献已合并到上游项目。',
    image: directory + 'ceiling-harness.webp',
    screenshot: { width: 2048, height: 1152, alt: 'DeepSeek Harness 明细展示示例钱包余额及今日、本月、累计 Token' },
  },
  {
    id: 'ceiling-taskbar',
    title: '任务栏快速查看',
    category: 'Windows 任务栏',
    description: '通过任务栏浮条和弹出面板快速查看剩余额度。',
    intro: '工作时可以直接用任务栏浮条查看额度。打开弹出面板后，可继续查看近期重置时间、计划用量和 DeepSeek Harness 余额。',
    image: directory + 'ceiling-taskbar.webp',
    screenshot: { width: 2160, height: 1320, alt: 'Ceiling 任务栏面板显示 Codex 用量、重置时间与 DeepSeek Harness 示例数据' },
  },
];

function AssistantExample() {
  return (
    <section className="ai-assistant-example" aria-labelledby="ai-example-title">
      <h4 id="ai-example-title">解题示例 · 鸡兔同笼</h4>
      <p>鸡和兔一共有 8 个头、22 只脚。鸡和兔各有几只？</p>
      <details>
        <summary>展开解题步骤</summary>
        <ol>
          <li>先试 8 只鸡、0 只兔，一共有 16 只脚。</li>
          <li>每把 1 只鸡换成 1 只兔，头数不变，脚数增加 2。</li>
          <li>脚数依次变成 18、20、22。达到 22 时，换了 3 只。</li>
        </ol>
        <p className="ai-example-answer">鸡有 5 只，兔有 3 只。</p>
      </details>
    </section>
  );
}

function VideoExample() {
  return (
    <aside className="ai-video-example" aria-label="相关教学视频">
      <p>B 站 · 相关教学视频</p>
      <strong>鸡兔同笼：列表法</strong>
      <div className="project-links">
        <a className="lab-text-link" href={lessonVideo} target="_blank" rel="noreferrer">观看 B 站教学视频</a>
        <a className="lab-text-link" href={lessonSearch} target="_blank" rel="noreferrer">在 B 站搜索同一知识点</a>
      </div>
    </aside>
  );
}

type FeatureSectionProps = {
  id: string;
  title: string;
  label: string;
  subtitle: string;
  features: readonly Feature[];
  action: ReactNode;
  extra: (featureId: string) => ReactNode;
};

function FeatureSection({ id, title, label, subtitle, features, action, extra }: FeatureSectionProps) {
  const [selectedId, setSelectedId] = useState(features[0].id);
  const feature = features.find((item) => item.id === selectedId) ?? features[0];
  const titleId = id + '-title';
  const detailsId = id + '-details';

  return (
    <section className="archive-section ai-feature-showcase" id={id} aria-labelledby={titleId}>
      <header className="archive-section-header ai-feature-heading">
        <div>
          <h2 id={titleId}>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {action}
      </header>

      <CardsSlider items={features} selectedId={selectedId} detailsId={detailsId}
        label={label} onSelect={setSelectedId} />

      <p className="sr-only" role="status">当前功能：{feature.title}</p>
      <article className="workflow-detail" id={detailsId} aria-labelledby={detailsId + '-title'}>
        <div className="workflow-detail-copy">
          <h3 id={detailsId + '-title'}>{feature.title}</h3>
          <p>{feature.intro}</p>
          {extra(feature.id)}
        </div>
        <div className="workflow-detail-visuals">
          <a href={feature.image} target="_blank" rel="noreferrer" aria-label={'查看高清截图：' + feature.title}>
            <Image src={feature.image} width={feature.screenshot.width} height={feature.screenshot.height}
              alt={feature.screenshot.alt} unoptimized />
            <span className="ai-screenshot-caption">查看高清截图</span>
          </a>
        </div>
      </article>
    </section>
  );
}

export function AiProjectShowcases({ onOpenAssistant }: { onOpenAssistant: () => void }) {
  return (
    <>
      <FeatureSection id="agents" title="AI 学习助手" label="浏览 AI 学习助手功能"
        subtitle="接入模型问答，分步讲解题目，并推荐相关教学视频。"
        features={assistantFeatures}
        action={<button className="lab-text-link ai-interface-button" type="button" onClick={onOpenAssistant}>打开助手界面</button>}
        extra={(id) => id === 'assistant-solution' ? <AssistantExample /> : id === 'assistant-videos' ? <VideoExample /> : null}
      />
      <FeatureSection id="open-source" title="Ceiling 与 DeepSeek Harness" label="浏览 Ceiling 功能"
        subtitle="在 Windows 上通过仪表盘和任务栏查看 AI 工具用量。"
        features={ceilingFeatures}
        action={<a className="lab-text-link" href="/lab/ceiling/demo.mp4">查看操作演示</a>}
        extra={(id) => id === 'ceiling-harness'
          ? <a className="lab-text-link" href="https://github.com/btsouth/ceiling/pull/535" target="_blank" rel="noreferrer">查看已合并的贡献</a>
          : null}
      />
    </>
  );
}

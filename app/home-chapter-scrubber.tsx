import { SiteChapterRail, type PageChapter } from '@/components/SiteChapterRail';

const chapters: PageChapter[] = [
  { id: 'about', title: '介绍', description: '认识少卿和他的学习实验室。' },
  { id: 'experience', title: '个人经历', description: '从认识 AI 到把它用进教学和学习。' },
  { id: 'courses', title: '作品集', description: '浏览课件、Ceiling、教师备课工作流和课堂点名。' },
  { id: 'resume-preview', title: '简历' },
  { id: 'contact', title: '联系', description: '查看微信和其他联系方式。' },
];

export function HomeChapterScrubber() {
  return <SiteChapterRail chapters={chapters} label="首页" />;
}

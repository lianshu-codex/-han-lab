import type { SliderCard } from '@/components/podie/uitripled--cards-slider/components/uitripled/cards-slider-shadcnui';
import { workflow } from './workflow';

type WorkflowLink = { label: string; href: string; download?: boolean };
type WorkflowVisual = { file: string; alt: string; width: number; height: number };
type WorkflowFeature = SliderCard & {
  intro: string;
  steps: readonly string[];
  links: readonly WorkflowLink[];
  visuals?: readonly WorkflowVisual[];
};

const { assets, repository } = workflow;
const skill = (name: string, file = 'SKILL.md') => repository + '/blob/main/.agents/skills/' + name + '/' + file;
const preview = (label: string, file: string): WorkflowLink => ({ label, href: assets + '/' + file });

const comparison = {
  file: 'preview-comparison.jpg',
  alt: '同一节循环课的三套版式，每套展示三页',
  width: 1320,
  height: 756,
};

const lessonOverview = {
  file: 'while-lesson-overview.jpg',
  alt: '《初识 while 循环》五页完整课件总览',
  width: 1320,
  height: 498,
};

const ink = {
  file: 'while-lesson-ink.jpg',
  alt: '在《初识 while 循环》课件上用课堂画笔画线',
  width: 1008,
  height: 567,
};

export const workflowFeatures: readonly WorkflowFeature[] = [
  {
    id: 'teaching-structure',
    category: '教学规范',
    title: '教学结构与规范',
    description: '给出专题、学生程度和已有素材，先确认教学目标与页面顺序。',
    image: assets + '/' + lessonOverview.file,
    intro: '整理整堂课要解决的问题，再按页面安排观察、解释、演示和练习。老师确认结构后，进入版式预览。',
    steps: [
      '每页围绕一到两个教学目标，复杂概念单独讲。',
      '从具体题目或运行结果引导学生观察，随后讲解概念、代码与执行过程。',
      '编程练习分成找错与实战。先指出错误行和错误点，再完成分级上机题。',
    ],
    links: [{ label: '查看教学规范 AGENTS.md', href: repository + '/blob/main/AGENTS.md' }],
  },
  {
    id: 'style-previews',
    category: '模板与选版',
    title: '三套版式预览',
    description: '同一节课做成三份可翻页 HTML，直观比较版式、代码和互动效果。',
    image: assets + '/' + comparison.file,
    intro: '从 34 套视觉模板里选出三套候选。以《初识 while 循环》为例，每份预览都包含同一页封面、代码结构和逐步执行演示。',
    steps: [
      '用真实课程内容试排，方便比较投影时的可读性。',
      '老师亲自翻页、点按钮，再选定完整课件的风格。',
      '确认后保留选中版本，并清理本轮落选的预览及其专用素材。',
    ],
    links: [
      preview('彩色积木', 'while-preview-a.html'),
      preview('蓝色讲义', 'while-preview-b.html'),
      preview('复古窗口', 'while-preview-c.html'),
      { label: '查看模板库说明', href: skill('beautiful-html-templates') },
    ],
    visuals: [comparison],
  },
  {
    id: 'interactive-lesson',
    category: '课件成品',
    title: '交互式课件',
    description: '把选定版式做成完整 HTML，可离线投影、翻页和逐步揭示答案。',
    image: assets + '/while-lesson-interaction.jpg',
    intro: '主入口负责从确认教学结构、协调选版到生成并检查成品。《初识 while 循环》完整示例是一个五页的 HTML 文件。',
    steps: [
      '用封面引入问题，再讲代码结构、单步执行、两步纠错和独立编程。',
      '让学生先预测循环结果，再点「下一步」观察变量如何变化。',
      '用方向键翻页、F 全屏。参考代码由老师按需点击揭晓。',
    ],
    links: [
      preview('打开完整课件', 'while-lesson.html'),
      { label: '下载离线课件', href: assets + '/while-lesson.html', download: true },
      { label: '查看课件主入口说明', href: skill('frontend-slides') },
    ],
    visuals: [lessonOverview],
  },
  {
    id: 'classroom-ink',
    category: '投影讲解',
    title: '离线课堂画笔',
    description: '按 D 开关画笔，直接在课件上圈重点、标代码和做板书。',
    image: assets + '/' + ink.file,
    intro: '课堂画笔随课件离线运行。进出全屏时，笔迹跟着页面缩放。翻回原页还能继续使用已有笔迹。',
    steps: [
      '用细笔或荧光笔选择五种颜色，边讲边标出当前代码或题目。',
      '可以擦除、撤销或清空本页笔迹。',
      '笔迹会保留到本次讲课结束，刷新或关闭页面后清除。',
    ],
    links: [
      preview('打开课件试用画笔', 'while-lesson.html'),
      { label: '查看画笔接入说明', href: skill('frontend-slides', 'deck-ink.md') },
    ],
    visuals: [ink],
  },
  {
    id: 'word-practice',
    category: '配套文件',
    title: 'Word 配套练习',
    description: '从课程重点生成可编辑练习，配答案页，也可单独用模板出题。',
    image: assets + '/python-list-practice-cover.jpg',
    intro: '《Python 列表进阶配套练习》含两页学生练习，共 15 题，覆盖列表切片和增删改查。第三页为独立参考答案。',
    steps: [
      '围绕课堂目标另出题，并与例题和课堂练习查重。',
      '按需组合选择、填空、判断和解答题。',
      '交付可编辑 Word 文件，并附独立答案页。',
    ],
    links: [
      { label: '下载 Word 练习与答案', href: assets + '/python-list-practice.docx', download: true },
      { label: '下载四种题型样张', href: assets + '/worksheet-sample.docx', download: true },
      { label: '查看练习模板说明', href: skill('artifact-template-maths-worksheet-2') },
    ],
    visuals: [1, 2].map((page) => ({
      file: 'python-list-practice-page-' + page + '.jpg',
      alt: '《Python 列表进阶配套练习》第 ' + page + ' 页',
      width: 905,
      height: 1280,
    })),
  },
  {
    id: 'watercolor-assets',
    category: '练习素材',
    title: '水彩动物素材',
    description: '仓库提供 35 张透明 PNG，可放在练习的学生页中。',
    image: assets + '/watercolor-stickers-preview.jpg',
    intro: '这组素材随仓库提供，用于给学生版练习添加一张小插图。预览展示了狐狸、兔子、猫头鹰等实际素材。',
    steps: [
      '每份练习选一张，等比例放在学生页左下方。',
      '保留题目和作答空间，方便打印与手写。',
    ],
    links: [{ label: '查看 PNG 素材目录', href: repository + '/tree/main/assets/stickers' }],
  },
];

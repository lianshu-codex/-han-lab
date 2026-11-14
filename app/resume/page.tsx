import { SectionPage } from '../../components/SectionPage';

export default function ResumePage() {
  return <SectionPage path="/resume" eyebrow="ABOUT HAND LAB" title="关于" intro="一个围绕教学、编程与动手制作的学习实验室。把知识讲清楚，也把想法做出来。">
    <article className="lab-article"><h2>让作品成为学习的入口</h2><p>Hand Lab 汇集编程教学课件、数学思维材料、课堂应用和互动游戏。你可以先从一个有兴趣的作品开始，再沿着相关手记理解它涉及的知识与方法。</p><p>课程设计关注学生如何理解一个问题：先观察具体例子，再解释关键概念，最后通过变化和练习检查理解。交互制作关注一件小事怎样更好地完成：输入清楚、规则明确、反馈及时。</p></article>
    <article className="lab-article"><h2>在这里可以找到什么</h2><dl className="lab-about-list"><dt>编程教学</dt><dd>Python 的输入、变量、条件、循环与数据结构；C++ 的数组操作、计数与进制专题。</dd><dt>数学思维</dt><dd>面向二、三、五年级的规律观察、巧算和数列课件，配合具体例题解释解题方法。</dd><dt>课堂工具</dt><dd>随机点名、备课进度管理和网页钢琴演示，适合从一个明确的小需求开始体验。</dd><dt>互动作品</dt><dd>连连看、拼图、贪吃蛇等游戏，以及作业辅导助手的前端界面预览。</dd></dl><a href="/portfolio">浏览所有作品</a></article>
    <article className="lab-article"><h2>使用与来源</h2><p>课件支持在线预览，提供 PPTX 的作品可下载后编辑。网页工具与游戏可以通过作品集打开；部分作品是界面演示，功能范围以作品说明为准。</p><p>收录作品的作者和开源许可保留在对应说明中。查看、修改或再分享某份作品前，请以该作品自己的许可说明为准。</p><a href="/blog">阅读学习与制作手记</a></article>
  </SectionPage>;
}

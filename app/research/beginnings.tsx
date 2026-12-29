export const beginningsTitle = '从认识AI到深度使用AI';

export function Beginnings({ showPullQuote = false }: { showPullQuote?: boolean }) {
  return <>
    <p>我最初接触人工智能，是出于大学期间论文写作的需求。当时主要利用AI辅助查阅资料、检索信息、梳理写作思路，将其作为传统搜索引擎的补充。</p>
    <p>参加工作后，随着教学、课程设计、资料查阅以及个人学习等方面的需求不断增加，我开始更加频繁地使用AI，并逐渐认识到，AI不仅是一个信息检索工具，更是一种能够提高生产效率、辅助学习和拓展个人能力的生产力工具。</p>
    {showPullQuote && <blockquote aria-hidden="true">“AI不仅是一个信息检索工具，更是一种能够提高生产效率、辅助学习和拓展个人能力的生产力工具。”</blockquote>}
    <p>在GPT-5.6 Sol时期，我开始将AI作为日常工作与学习中的主力工具，并从单纯的工具使用转向系统化学习，逐步探索AI的运行原理、应用场景以及AI Coding等新兴技术方向。</p>
  </>;
}

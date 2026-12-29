import { workUrl } from './lab-content';
import { pptGroups } from './portfolio/teaching-works';
import { getWorkThumbnail } from './portfolio/preview-thumbnails';
import type { PortfolioWork } from './portfolio/work-types';
import { HomePortfolioMarquee, type HomePortfolioCard, type HomePortfolioRow } from './home-portfolio-marquee';
import { homeProjects } from './home-work-showcase';

function cardFor(deck: PortfolioWork | undefined, cover = deck?.thumbnail): HomePortfolioCard[] {
  if (!deck?.href || !cover) return [];
  return [{ title: deck.title, href: workUrl(deck.href, deck.title), cover }];
}

function featuredCard(category: string, folder: string, filename: string, cover: string) {
  const href = '/portfolio/ppt/' + folder + '/' + encodeURIComponent(filename);
  return cardFor(pptGroups[category].find((deck) => deck.href === href), cover);
}

const classroomCover = (name: string) => '/lab/course-covers/' + name + '.jpg';

function featuredHtmlCards(slugs: string[]) {
  return slugs.flatMap((slug) => {
    const href = `/portfolio/ppt/html/${slug}/index.html`;
    const deck = pptGroups['HTML PPT'].find((work) => work.href === href);
    return deck ? cardFor(deck, getWorkThumbnail(deck)) : [];
  });
}

function categorizedHtmlCards(categories: string[]) {
  return categories.flatMap(category => pptGroups[category]
    .filter(deck => deck.tag === 'HTML PPT')
    .flatMap(deck => cardFor(deck, getWorkThumbnail(deck))));
}

const rows: HomePortfolioRow[] = [
  {
    label: 'Python',
    category: 'Python',
    cards: [
      ...categorizedHtmlCards(['Python']),
      ...featuredHtmlCards(['python-while', 'python-windmill', 'python-calendar', 'python-functions', 'python-functions-arguments']),
      ...featuredCard('Python', 'python/classroom', '第1课-认识Python_.pdf', '/lab/python-course-cover.png'),
      ...featuredCard('Python', 'python/classroom', '第3课_可爱的变量.pdf', classroomCover('python-variables')),
      ...featuredCard('Python', 'python/classroom', '第10课_if条件语句.pdf', classroomCover('python-conditions')),
      ...featuredCard('Python', 'python/classroom', '第24课_海龟绘图基础指令.pdf', classroomCover('python-turtle')),
      ...featuredCard('Python', 'python/classroom', '第34课.多维列表.pdf', classroomCover('python-lists')),
    ],
  },
  {
    label: 'C++',
    category: 'C++',
    cards: [
      ...featuredHtmlCards(['cpp-if-one', 'bitwise-topic']),
      ...pptGroups['C++'].flatMap((deck) => cardFor(deck)),
    ],
  },
  {
    label: '数学思维',
    category: '四年级奥数',
    cards: [
      ...pptGroups['四年级奥数'].flatMap((deck) => cardFor(deck)),
      ...categorizedHtmlCards(['三年级奥数', '二年级奥数', '五年级奥数', '六年级奥数']),
      ...featuredHtmlCards(['one-stroke', 'chicken-rabbit', 'grade5-linear-equations']),
      ...featuredCard('二年级奥数', 'math/classroom/grade2', '二年级奥数_找规律填数.pdf', classroomCover('math-patterns')),
      ...featuredCard('三年级奥数', 'math/classroom/grade3', '逻辑推理——三年级体验课.pdf', classroomCover('math-logic')),
      ...featuredCard('五年级奥数', 'math/classroom/grade5', '五年级奥数_初识等差数列_绘本课堂.pdf', classroomCover('math-sequences')),
    ],
  },
  { label: '精选项目', cards: homeProjects },
];

export function HomeCourseGallery() {
  return (
    <section className="lab-section home-courses" id="courses" aria-labelledby="courses-title">
      <div className="lab-section-heading">
        <h2 id="courses-title">作品集</h2>
      </div>
      <nav className="course-categories" aria-label="作品分类">
        {rows.map(({ label, category }) => (
          <a
            className="lab-text-link"
            href={category ? '/portfolio?category=' + encodeURIComponent(category) + '#ppt' : '#portfolio'}
            key={label}
          >
            {label}
          </a>
        ))}
        <a className="lab-text-link" href="/portfolio#ppt">全部课件</a>
      </nav>
      <HomePortfolioMarquee rows={rows} />
      <div className="course-gallery-footer">
        <a className="lab-button" href="/portfolio">全部作品</a>
      </div>
    </section>
  );
}

import Image from 'next/image';
import { workUrl } from './lab-content';
import { pptGroups } from './portfolio/teaching-works';
import { getWorkThumbnail } from './portfolio/preview-thumbnails';
import type { PortfolioWork } from './portfolio/work-types';

type CourseCard = { title: string; href: string; cover: string };

function cardFor(deck: PortfolioWork | undefined, cover = deck?.thumbnail): CourseCard[] {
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

const rows = [
  {
    label: 'Python',
    category: 'Python',
    cards: [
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
      ...featuredHtmlCards(['one-stroke', 'chicken-rabbit', 'grade5-linear-equations']),
      ...pptGroups['四年级奥数'].flatMap((deck) => cardFor(deck)),
      ...featuredCard('二年级奥数', 'math/classroom/grade2', '二年级奥数_找规律填数.pdf', classroomCover('math-patterns')),
      ...featuredCard('三年级奥数', 'math/classroom/grade3', '逻辑推理——三年级体验课.pdf', classroomCover('math-logic')),
      ...featuredCard('五年级奥数', 'math/classroom/grade5', '五年级奥数_初识等差数列_绘本课堂.pdf', classroomCover('math-sequences')),
    ],
  },
];

export function HomeCourseGallery() {
  return (
    <section className="lab-section home-courses" id="courses" aria-labelledby="courses-title">
      <div className="lab-section-heading">
        <h2 id="courses-title">PPT 作品展示</h2>
      </div>
      <nav className="course-categories" aria-label="课件分类">
        {rows.map(({ label, category }) => (
          <a className="lab-text-link" href={'/portfolio?category=' + encodeURIComponent(category) + '#ppt'} key={category}>
            {label}
          </a>
        ))}
      </nav>
      <div className="course-gallery">
        {rows.map(({ label, cards }) => (
          <div className="course-row" key={label}>
            <div className="course-track" style={{ animationDuration: `${(cards.length * 12.8).toFixed(1)}s` }}>
              {[false, true].map((copy) => (
                <ul className="course-card-list" key={Number(copy)} aria-label={label + '精选课件'} aria-hidden={copy || undefined}>
                  {cards.map(({ title, href, cover }) => (
                    <li key={href}>
                      <a className="course-card" href={href} tabIndex={copy ? -1 : undefined}>
                        <Image src={cover} alt="" width={768} height={432} unoptimized />
                        <span>{title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="course-gallery-footer">
        <a className="lab-button" href="/portfolio#ppt">探索所有ppt</a>
      </div>
    </section>
  );
}

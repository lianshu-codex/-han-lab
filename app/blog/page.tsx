import { SectionPage } from '../../components/SectionPage';
import { notes } from '../lab-content';

export default function BlogPage() {
  return <SectionPage path="/blog" eyebrow="NOTES & WRITING" title="学习手记" intro="把课堂里的观察、代码的执行过程和制作中的思考，写成可以反复使用的方法。">
    <nav className="reading-index" aria-label="文章目录">{notes.map((note) => <a key={note.id} href={`#${note.id}`}>{note.title}</a>)}</nav>
    {notes.map((note) => <article className="lab-article" id={note.id} key={note.id}><header><span>{note.category}</span><h2>{note.title}</h2><p className="article-summary">{note.summary}</p></header>{note.sections.map(([heading, body]) => <section key={heading}><h3>{heading}</h3><p>{body}</p></section>)}<a href={note.link}>{note.linkLabel}</a></article>)}
  </SectionPage>;
}

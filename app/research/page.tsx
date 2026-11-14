import { SectionPage } from '../../components/SectionPage';
import { experiments } from '../lab-content';

export default function ResearchPage() {
  return <SectionPage path="/research" eyebrow="LEARNING BY MAKING" title="动手实验" intro="每次从一个具体问题出发，先观察，再尝试，最后解释结果。这里的实验可以和站内作品一起体验。">
    {experiments.map((experiment) => <article className="lab-article" id={experiment.id} key={experiment.id}><header><span>{experiment.tag}</span><h2>{experiment.name}</h2></header><p className="article-summary">{experiment.question}</p><p>{experiment.description}</p><h3>动手观察</h3><ol>{experiment.steps.map((step) => <li key={step}>{step}</li>)}</ol><a href={experiment.href}>{experiment.label}</a></article>)}
  </SectionPage>;
}

import { SectionPage } from '../../components/SectionPage';
import { ResumePreview } from '../../components/ResumePreview';
import { ResumeComments } from '../../components/ResumeComments';

const chapters = [
  { id: 'resume-pdf', title: '少卿的个人简历' },
  { id: 'resume-comments', title: '简历留言' },
];

export default function ResumePage() {
  return <SectionPage path="/resume" eyebrow="HAND LAB" title="简历" chapters={chapters} intro="少卿的个人简历。">
    <section className="lab-resume-document" id="resume-pdf" aria-label="少卿的个人简历">
      <ResumePreview />
    </section>
    <ResumeComments />
  </SectionPage>;
}

import Image from 'next/image';

const pdf = '/profile/shaoqing-resume.pdf';

export function ResumePreview({ home = false }: { home?: boolean }) {
  return (
    <div className={home ? 'lab-resume-preview lab-resume-preview-home' : 'lab-resume-preview'}>
      <div className="lab-resume-details">
        {home && <h3>少卿的个人简历</h3>}
        <div className="lab-resume-actions">
          {home ? (
            <a className="lab-button" href="/resume#resume-pdf">查看完整简历</a>
          ) : (
            <a className="lab-text-link" href={pdf} target="_blank" rel="noopener noreferrer">打开 PDF</a>
          )}
          <a className="lab-text-link" href={pdf} download="少卿-个人简历.pdf">下载 PDF</a>
          <a className="lab-text-link" href={home ? '/resume#resume-comments' : '#resume-comments'}>留下建议</a>
        </div>
      </div>
      <a className="lab-resume-paper" href={home ? '/resume#resume-pdf' : pdf}
        target={home ? undefined : '_blank'} rel={home ? undefined : 'noopener noreferrer'}>
        <Image src="/profile/shaoqing-resume.webp" alt="少卿个人简历第一页预览"
          width={849} height={1200} unoptimized />
      </a>
    </div>
  );
}

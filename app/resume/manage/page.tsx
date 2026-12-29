import { SiteHeader } from '@/components/SiteHeader';
import { StarfieldBackground } from '@/components/upstream/StarfieldBackground';
import { CommentManager } from './comment-manager';

export const metadata = {
  title: '留言管理 · Hand Lab',
  robots: { index: false, follow: false },
};

export default function ResumeCommentManagementPage() {
  return <>
    <StarfieldBackground />
    <SiteHeader active="/resume" />
    <main id="main-content" tabIndex={-1} className="layout section-page">
      <div className="resume-comment-manager">
        <h1>留言管理</h1>
        <CommentManager />
      </div>
    </main>
  </>;
}

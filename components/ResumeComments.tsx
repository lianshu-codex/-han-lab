'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  catStickers, commentMessageLimit, type ResumeComment,
} from '@/lib/resume-comments';
import './resume-comments.css';

const endpoint = '/api/resume-comments';
const dateLabel = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium' });

export function ResumeComments() {
  const [comments, setComments] = useState<ResumeComment[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reload, setReload] = useState(0);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const draftId = useRef<string | null>(null);

  useEffect(() => {
    const request = new AbortController();
    setLoadState('loading');
    fetch(endpoint, { signal: request.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const { comments: loaded }: { comments: ResumeComment[] } = await response.json();
        if (request.signal.aborted) return;
        setComments(previous => {
          const ids = new Set(loaded.map(comment => comment.id));
          return [...previous.filter(comment => !ids.has(comment.id)), ...loaded];
        });
        setLoadState('ready');
      })
      .catch(() => {
        if (!request.signal.aborted) setLoadState('error');
      });
    return () => request.abort();
  }, [reload]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !message.trim()) return;
    setSending(true);
    setNotice(undefined);
    try {
      draftId.current ??= crypto.randomUUID();
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: draftId.current, name: '', message, sticker: null }),
      });
      if (!response.ok) throw new Error();
      const { comment }: { comment: ResumeComment } = await response.json();
      setComments(previous => [comment, ...previous.filter(item => item.id !== comment.id)]);
      setMessage('');
      draftId.current = null;
      setNotice({ text: '留言已发出，谢谢你的建议。' });
    } catch {
      setNotice({ text: '发送失败，留言内容已保留，可以再试一次。', error: true });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="resume-comments" id="resume-comments" aria-labelledby="resume-comments-heading">
      <h2 id="resume-comments-heading">欢迎留下你的建议</h2>
      <div className="resume-comment-list" role="region" aria-label="历史留言" tabIndex={0}>
        {loadState === 'loading' && <p role="status">正在加载留言…</p>}
        {loadState === 'error' && <p>暂时无法加载留言。<button className="lab-text-link" type="button" onClick={() => setReload(value => value + 1)}>重试</button></p>}
        {loadState === 'ready' && comments.length === 0 && <p>还没有留言</p>}
        {comments.length > 0 && (
          <ol>
            {comments.map(comment => {
              const reaction = catStickers.find(item => item.id === comment.sticker);
              const date = new Date(comment.createdAt);
              return (
                <li key={comment.id}>
                  <div className="resume-comment-meta">
                    {comment.name && <strong>{comment.name}</strong>}
                    <time dateTime={date.toISOString()}>{dateLabel.format(date)}</time>
                  </div>
                  {comment.message && <p>{comment.message}</p>}
                  {reaction && <span className="resume-comment-reaction" role="img" aria-label={reaction.label}>{reaction.emoji}</span>}
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <form className="resume-comment-form" onSubmit={submit}>
        <input aria-label="留言" placeholder="写一句公开留言…" value={message}
          type="text" enterKeyHint="send" maxLength={commentMessageLimit} readOnly={sending}
          onChange={event => { draftId.current = null; setMessage(event.target.value); }} />
        <button type="submit" disabled={sending || !message.trim()}>
          {sending ? '发送中…' : '发送'}
        </button>
      </form>
      {notice && <p className={notice.error ? 'resume-comment-error' : 'sr-only'}
        role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
    </section>
  );
}

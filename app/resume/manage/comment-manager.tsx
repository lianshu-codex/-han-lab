'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { catStickers, type ResumeComment } from '@/lib/resume-comments';
import './manage.css';

const endpoint = '/api/resume-comments/manage';
const dateLabel = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' });
type CommentPage = { comments: ResumeComment[]; next: string | null };

async function request(key: string, query = '', method = 'GET') {
  const response = await fetch(endpoint + query, {
    method, cache: 'no-store', headers: { Authorization: 'Bearer ' + key },
  });
  if (response.ok) return response;
  const body: unknown = await response.json().catch(() => null);
  const message = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
    ? body.error : '暂时无法连接留言管理，请重试。';
  throw new Error(message);
}

export function CommentManager() {
  const [key, setKey] = useState('');
  const [comments, setComments] = useState<ResumeComment[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => setBusy(false), []);

  async function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loadPage();
  }

  async function loadPage(before?: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const query = before ? '?before=' + encodeURIComponent(before) : '';
      const response = await request(key.trim(), query);
      const page: CommentPage = await response.json();
      setComments(previous => before ? [...(previous ?? []), ...page.comments] : page.comments);
      setCursor(page.next);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : '暂时无法加载留言。');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('删除这条留言？删除后将从公开留言区移除。')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await request(key.trim(), '?id=' + encodeURIComponent(id), 'DELETE');
      setComments(previous => previous?.filter(item => item.id !== id) ?? []);
      setNotice('已删除这条留言。');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : '暂时无法删除留言。');
    } finally {
      setBusy(false);
    }
  }

  function lock() {
    setComments(null);
    setCursor(null);
    setKey('');
    setError('');
    setNotice('');
  }

  return <>
    {comments === null ? (
      <form className="resume-manager-login" method="post" onSubmit={load}>
        <label htmlFor="resume-manager-key">管理密钥</label>
        <input id="resume-manager-key" type="password" autoComplete="off" maxLength={256}
          value={key} onChange={event => setKey(event.target.value)} disabled={busy} required />
        <button className="lab-button" disabled={busy || !key.trim()}>
          {busy ? '正在打开…' : '打开留言管理'}
        </button>
      </form>
    ) : (
      <>
        <div className="resume-manager-actions">
          <button className="lab-text-link" disabled={busy} onClick={() => loadPage()}>刷新</button>
          <button className="lab-text-link" disabled={busy} onClick={lock}>退出管理</button>
        </div>
        {comments.length === 0 && !cursor && <p>暂无留言</p>}
        {comments.length > 0 && (
          <ul className="resume-manager-list">
            {comments.map(comment => {
              const reaction = catStickers.find(item => item.id === comment.sticker);
              const date = new Date(comment.createdAt);
              return (
                <li key={comment.id}>
                  <div>
                    <p className="resume-manager-date">
                      {comment.name || '匿名访客'} · <time dateTime={date.toISOString()}>{dateLabel.format(date)}</time>
                    </p>
                    {comment.message && <p className="resume-manager-message">{comment.message}</p>}
                    {reaction && <span role="img" aria-label={reaction.label}>{reaction.emoji}</span>}
                  </div>
                  <button type="button" disabled={busy} onClick={() => remove(comment.id)}>删除</button>
                </li>
              );
            })}
          </ul>
        )}
        {cursor && <button className="lab-text-link" disabled={busy} onClick={() => loadPage(cursor)}>加载更早的留言</button>}
      </>
    )}
    {error && <p className="resume-manager-error" role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
  </>;
}

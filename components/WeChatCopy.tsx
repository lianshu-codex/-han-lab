'use client';

import { useState } from 'react';

export function WeChatCopy({ value }: { value: string }) {
  const [status, setStatus] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('已复制');
    } catch {
      setStatus('可选中微信号手动复制');
    }
  }
  return <div className="hl-wechat">
    <span>微信</span><strong>{value}</strong>
    <button type="button" onClick={copy}>复制</button>
    <span className="hl-copy-status" aria-live="polite">{status}</span>
  </div>;
}

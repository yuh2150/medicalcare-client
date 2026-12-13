'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiClient, errorMessage, isRecord } from '@/services/config';

export function RagDemoPanel() {
  const { user } = useAuth();
  return user ? <Demo key={user.id} /> : null;
}
function Demo() {
  const [enabled, setEnabled] = useState(false);
  const [question, setQuestion] = useState('What time does the fictional demo help desk open?');
  const [result, setResult] = useState<Record<string, unknown>>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    apiClient.get('/assistant/demo/rag/status').then(r => {
      if (active && isRecord(r.data)) setEnabled(r.data.enabled === true);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  if (!enabled) return null;
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setResult(undefined);
    try {
      const data: unknown = (await apiClient.post('/assistant/demo/rag/chat', { question }, { timeout: 75000 })).data;
      if (!isRecord(data) || typeof data.answer !== 'string' || !Array.isArray(data.citations))
        throw new Error('Phản hồi demo không hợp lệ');
      setResult(data);
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }
  return <section aria-label="Demo RAG phi lâm sàng" className="my-6 space-y-3 rounded-xl border p-4">
    <h2 className="font-semibold">Demo hỏi đáp tài liệu giả định</h2>
    <p>Chỉ dùng FAQ giả định để kiểm thử hệ thống. Không cung cấp tư vấn y khoa hoặc sử dụng hồ sơ bệnh nhân.</p>
    <form onSubmit={submit} className="flex flex-wrap gap-3">
      <select aria-label="Câu hỏi FAQ demo" value={question} disabled={busy} onChange={e => setQuestion(e.target.value)}>
        <option value="What time does the fictional demo help desk open?">Quầy hỗ trợ demo mở cửa lúc nào?</option>
        <option value="What time does the fictional demo library close?">Thư viện demo đóng cửa lúc nào?</option>
      </select>
      <button type="submit" disabled={busy} className="rounded bg-blue-700 px-4 py-2 text-white">
        {busy ? 'Đang tra cứu…' : 'Hỏi tài liệu demo'}
      </button>
    </form>
    {error && <p role="alert">{error}</p>}
    {result && <div aria-live="polite">
      <p>{String(result.answer)}</p>
      <ul>{(result.citations as unknown[]).map((c, i) => isRecord(c) ?
        <li key={i}>Nguồn: {String(c.source_name)}</li> : null)}</ul>
    </div>}
  </section>;
}

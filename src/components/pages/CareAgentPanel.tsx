'use client';

import { useState } from 'react';
import { Result } from './AssistantToolsPanel';
import { useAuth } from '@/context/AuthContext';
import { apiClient, errorMessage, isRecord } from '@/services/config';

type ChatEntry = { role: 'user'; message: string } | { role: 'assistant'; response: Record<string, unknown> };

export function CareAgentPanel() {
  const { user } = useAuth();
  // Remount on account change: never retain a previous account's conversation in the UI.
  return user ? <Conversation key={user.id} /> : <p>Đăng nhập để sử dụng trợ lý điều phối.</p>;
}

function Conversation() {
  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState<string>();
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [consumed, setConsumed] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function accept(result: unknown) {
    if (!isRecord(result) || typeof result.message !== 'string' || typeof result.conversation_id !== 'string')
      throw new Error('Phản hồi trợ lý không hợp lệ');
    setConversation(result.conversation_id);
    setEntries(previous => [...previous.slice(-39), { role: 'assistant', response: result }]);
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !message.trim()) return;
    setBusy(true); setError('');
    const text = message.trim();
    setEntries(previous => [...previous.slice(-39), { role: 'user', message: text }]);
    setMessage('');
    try {
      const result: unknown = (await apiClient.post('/assistant/agent/chat', {
        message: text, ...(conversation ? { conversation_id: conversation } : {}),
      }, { timeout: 70000 })).data;
      accept(result);
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  async function confirm(id: string) {
    if (busy || consumed.includes(id)) return;
    setBusy(true); setError('');
    // A network failure may follow a committed booking. Do not resubmit automatically.
    setConsumed(previous => [...previous, id]);
    try {
      accept((await apiClient.post('/assistant/agent/confirm', {
        confirmation_id: id, confirmed: true,
      }, { timeout: 70000 })).data);
    } catch (err) {
      setError(errorMessage(err) + ' Hãy kiểm tra trạng thái lịch hẹn trước khi gửi yêu cầu mới.');
    } finally { setBusy(false); }
  }
  async function clear() {
    setBusy(true); setError('');
    try {
      if (conversation) await apiClient.delete('/assistant/agent/conversations/' + conversation);
      setConversation(undefined); setEntries([]); setConsumed([]);
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3 rounded-xl border p-4" aria-label="Trợ lý điều phối">
    <h2 className="font-semibold">Trợ lý điều phối khám bệnh</h2>
    <p className="text-sm">Bạn có thể tìm bác sĩ, chọn giờ và đặt lịch ngay trong hội thoại. Trợ lý sẽ hỏi thông tin còn thiếu và yêu cầu xác nhận trước khi thay đổi lịch hẹn.</p>
    <div aria-live="polite" className="space-y-3">
      {entries.map((entry, i) => {
        if (entry.role === 'user') return <article key={i} className="ml-6 rounded-lg bg-blue-50 p-3">
          <p className="text-xs font-medium">Bạn</p><p className="whitespace-pre-wrap">{entry.message}</p>
        </article>;
        const response = entry.response;
        const id = typeof response.confirmation_id === 'string' ? response.confirmation_id : undefined;
        return <article key={i} className="mr-6 rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-medium">Trợ lý MedicalCare</p>
          <p className="whitespace-pre-wrap">{String(response.message)}</p>
          {isRecord(response.structured_data) && Object.keys(response.structured_data).length > 0 &&
            <details open={response.requires_confirmation === true}><summary>Xem thông tin từ MedicalCare</summary>
              <Result value={response.structured_data} />
            </details>}
          {response.requires_confirmation === true && id && i === entries.length - 1 &&
            <button type="button" disabled={busy || consumed.includes(id)} onClick={() => confirm(id)}
              className="mt-3 rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50">
              {consumed.includes(id) ? 'Đã gửi xác nhận' : 'Xác nhận thực hiện'}
            </button>}
        </article>;
      })}
    </div>
    <form onSubmit={submit} className="flex gap-2">
      <input aria-label="Nhu cầu khám hoặc triệu chứng" className="min-w-0 flex-1 rounded border p-2"
        placeholder="Ví dụ: Tôi muốn khám vào sáng mai"
        value={message} onChange={event => setMessage(event.target.value)} maxLength={4000} required disabled={busy} />
      <button type="submit" disabled={busy} className="rounded bg-blue-700 px-4 text-white">{busy ? 'Đang xử lý…' : 'Gửi'}</button>
      <button type="button" onClick={clear} disabled={busy}>Xóa hội thoại</button>
    </form>
    {error && <p role="alert">{error}</p>}
  </section>;
}

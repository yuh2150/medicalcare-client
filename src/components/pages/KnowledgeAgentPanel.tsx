'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiClient, errorMessage, isRecord } from '@/services/config';

type Entry = { role: 'user'; text: string } | { role: 'assistant'; value: Record<string, unknown> };

function GradCam({ id }: { id: string }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let objectUrl = '';
    const controller = new AbortController();
    void apiClient.get('/assistant/skin-research/artifacts/' + encodeURIComponent(id), {
      responseType: 'blob', signal: controller.signal,
    }).then(response => {
      if (!active) return;
      objectUrl = URL.createObjectURL(response.data as Blob);
      setUrl(objectUrl);
    }).catch(err => { if (active) setError(errorMessage(err)); });
    return () => { active = false; controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [id]);
  return <figure>
    {/* eslint-disable-next-line @next/next/no-img-element -- authenticated temporary blob */}
    {url && <img src={url} alt="Grad-CAM: vùng ảnh ảnh hưởng đến dự đoán" width={224} height={224} />}
    {error && <p role="status">Không tải được ảnh giải thích: {error}</p>}
    <figcaption>Grad-CAM không xác nhận vị trí tổn thương hay chẩn đoán.</figcaption>
  </figure>;
}

const LANE_LABELS: Record<string, string> = {
  healthcare_analysis: 'Healthcare Analysis (Phân tích Y khoa)',
  consultation_support: 'Consultation Support (Tư vấn RAG/KG)',
  care_management: 'Care Management (Quản lý Chăm sóc)',
  emergency: 'Emergency Safety Gate (Cảnh báo Khẩn cấp)',
};

function EvidenceResponse({ value }: { value: Record<string, unknown> }) {
  const skinAnalysis = isRecord(value.skin_analysis) ? value.skin_analysis : null;
  const images = skinAnalysis && Array.isArray(skinAnalysis.images) ? skinAnalysis.images : [];
  const citations = Array.isArray(value.citations) ? value.citations : [];
  const lane = typeof value.lane === 'string' ? value.lane : '';
  const specialists = Array.isArray(value.specialists_used)
    ? value.specialists_used.filter((s): s is string => typeof s === 'string')
    : [];
  const totalLatencyMs = typeof value.total_latency_ms === 'number' ? value.total_latency_ms : null;
  const trace = Array.isArray(value.execution_trace) ? value.execution_trace.filter(isRecord) : [];
  const abstentionReasons = Array.isArray(value.abstention_reasons)
    ? value.abstention_reasons.filter((r): r is string => typeof r === 'string')
    : [];
  return <article className="rounded-lg bg-slate-50 p-3 space-y-2">
    {lane && (
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded bg-blue-100 px-2 py-0.5 font-medium text-blue-900">
          {LANE_LABELS[lane] || lane}
        </span>
        {specialists.length > 0 && (
          <span className="text-slate-600">
            Tác nhân: {specialists.join(', ')}
          </span>
        )}
        {totalLatencyMs !== null && (
          <span className="text-slate-500">
            ({totalLatencyMs.toFixed(1)} ms)
          </span>
        )}
      </div>
    )}
    {abstentionReasons.length > 0 && (
      <div className="flex flex-wrap gap-1.5 text-xs">
        {abstentionReasons.map((reason) => (
          <span key={reason} className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
            Lý do từ chối/giới hạn: {reason}
          </span>
        ))}
      </div>
    )}
    {skinAnalysis && (
      <div className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Nghiên cứu — Không phải chẩn đoán lâm sàng (release: {String(skinAnalysis.release || 'BLOCKED')})
      </div>
    )}
    <p className="whitespace-pre-wrap">{String(value.answer)}</p>
    {images.filter(isRecord).map((image, index) => {
      const topK = Array.isArray(image.top_k) ? image.top_k.filter(isRecord) : [];
      return (
        <section key={index} aria-label={`Kết quả ảnh ${index + 1}`} className="space-y-1">
          <p className="text-sm font-medium">Ảnh {index + 1}: {String(image.status || 'Cần kiểm tra')}</p>
          {topK.length > 0 && (
            <ul className="space-y-1 text-xs text-slate-700">
              {topK.map((item, kIdx) => {
                const prob = typeof item.probability === 'number' ? item.probability : null;
                const pct = prob !== null ? Math.min(100, Math.max(0, prob * 100)) : 0;
                return (
                  <li key={kIdx} className="space-y-0.5">
                    <div className="flex justify-between">
                      <span>{String(item.label || item.class_name || 'Ứng viên')}</span>
                      <span className="font-medium">
                        {prob !== null ? `${pct.toFixed(1)}% (calibrated)` : String(item.confidence ?? '')}
                      </span>
                    </div>
                    {prob !== null && (
                      <div className="h-1.5 w-full rounded bg-slate-200">
                        <div className="h-1.5 rounded bg-blue-600" style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {typeof image.gradcam_artifact_id === 'string' && /^[a-f0-9]{32}$/.test(image.gradcam_artifact_id) &&
            <GradCam id={image.gradcam_artifact_id} />}
        </section>
      );
    })}
    {citations.length > 0 && <ul aria-label="Nguồn tham khảo" className="list-disc pl-5">
      {citations.filter(isRecord).map((citation, index) => {
        const href = typeof citation.source_uri === 'string' && /^https:\/\//.test(citation.source_uri) ? citation.source_uri : '';
        const name = String(citation.source_name || `Nguồn ${index + 1}`);
        return <li key={index}>{href ? <a href={href} rel="noopener noreferrer" target="_blank">{name}</a> : name}</li>;
      })}
    </ul>}
    {trace.length > 0 && (
      <details className="rounded border border-slate-200 bg-white p-2 text-xs text-slate-700">
        <summary className="cursor-pointer font-medium text-slate-800">
          Agent Execution Trace &amp; Explainability ({trace.length} bước)
        </summary>
        <ul className="mt-2 space-y-1">
          {trace.map((step, sIdx) => (
            <li key={sIdx} className="flex justify-between gap-2 border-t border-slate-100 pt-1">
              <span>{String(step.step ?? 'step')} · {String(step.tool ?? 'tool')}</span>
              <span>
                {String(step.status ?? 'ok')}
                {typeof step.latency_ms === 'number' ? ` (${step.latency_ms.toFixed(1)} ms)` : ''}
              </span>
            </li>
          ))}
        </ul>
      </details>
    )}
    {skinAnalysis && (
      <div className="pt-1">
        <Link href="/appointments/book" className="inline-block rounded bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800">
          Đặt lịch khám chuyên khoa Da liễu
        </Link>
      </div>
    )}
    {value.escalated === true && <p className="text-sm">Cần người có chuyên môn kiểm tra. Không tự dùng kết quả để chẩn đoán hoặc kê thuốc.</p>}
  </article>;
}

export function KnowledgeAgentPanel() {
  const { user } = useAuth();
  return user ? <KnowledgeConversation key={user.id} allowResearch={user.role === 'admin' || user.role === 'doctor'} /> :
    <p>Đăng nhập để tra cứu tri thức có nguồn.</p>;
}

function KnowledgeConversation({ allowResearch }: { allowResearch: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [skinEnabled, setSkinEnabled] = useState(false);
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [conversation, setConversation] = useState<string>();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let active = true;
    void apiClient.get('/assistant/knowledge/status').then(r => { if (active) setEnabled(r.data?.enabled === true); }).catch(() => {});
    if (allowResearch) void apiClient.get('/assistant/skin-research/status').then(r => {
      if (active) setSkinEnabled(r.data?.enabled === true);
    }).catch(() => {});
    return () => { active = false; };
  }, [allowResearch]);
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (busy || (!message.trim() && files.length === 0)) return;
    if (files.length > 5 || files.some(f => !['image/png', 'image/jpeg', 'image/webp'].includes(f.type) || f.size > 10 * 1024 * 1024 || !f.size) ||
        files.reduce((sum, f) => sum + f.size, 0) > 20 * 1024 * 1024) {
      setError('Chọn tối đa 5 ảnh PNG/JPEG/WebP, mỗi ảnh tối đa 10 MB, tổng tối đa 20 MB.'); return;
    }
    const text = message.trim() || 'Tôi đang bị bệnh gì?';
    setBusy(true); setError('');
    setEntries(old => [...old.slice(-39), { role: 'user', text: text + (files.length ? ` (${files.length} ảnh)` : '') }]);
    try {
      let response;
      if (files.length) {
        const form = new FormData(); files.forEach(file => form.append('files', file));
        form.append('message', text); form.append('xai_method', 'gradcam');
        if (conversation) form.append('conversation_id', conversation);
        response = await apiClient.post('/assistant/skin-research/analyze', form, { timeout: 70000 });
      } else response = await apiClient.post('/assistant/knowledge/chat', {
        message: text, ...(conversation ? { conversation_id: conversation } : {}),
      }, { timeout: 70000 });
      const value: unknown = response.data;
      if (!isRecord(value) || typeof value.answer !== 'string' || typeof value.conversation_id !== 'string' ||
          !/^[A-Za-z0-9_-]{16,128}$/.test(value.conversation_id)) throw new Error('Phản hồi Agent không hợp lệ.');
      setConversation(value.conversation_id);
      setEntries(old => [...old.slice(-39), { role: 'assistant', value }]);
      setMessage(''); setFiles([]); if (fileInput.current) fileInput.current.value = '';
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  async function clear() {
    setBusy(true); setError('');
    try {
      if (conversation) await apiClient.delete('/assistant/knowledge/conversations/' + encodeURIComponent(conversation));
      setConversation(undefined); setEntries([]); setFiles([]); setMessage('');
      if (fileInput.current) fileInput.current.value = '';
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3 rounded-xl border p-4" aria-label="Tra cứu tri thức và ảnh da">
    <h2 className="font-semibold">Tra cứu tri thức y khoa có nguồn</h2>
    <p className="text-sm">Câu trả lời cần có bằng chứng phù hợp. Thông tin tham khảo không thay thế việc thăm khám.</p>
    {!enabled && <p role="status">Dịch vụ tra cứu chưa được cấu hình hoặc chưa sẵn sàng.</p>}
    {allowResearch && <p className="text-sm">Phân tích ảnh chỉ mở khi staging nghiên cứu được bật. Nhãn từ ảnh là giả thuyết chưa xác nhận; ngữ cảnh được giữ tối đa 15 phút.</p>}
    <div aria-live="polite" className="space-y-2">{entries.map((entry, index) => entry.role === 'user' ?
      <p key={index} className="whitespace-pre-wrap rounded bg-blue-50 p-3">{entry.text}</p> :
      <EvidenceResponse key={index} value={entry.value} />)}</div>
    <form onSubmit={event => void send(event)} className="space-y-2">
      <label className="block">Câu hỏi tri thức hoặc câu hỏi tiếp theo
        <textarea aria-label="Câu hỏi tri thức hoặc ảnh da" value={message} maxLength={4000} disabled={busy}
          onChange={event => setMessage(event.target.value)} className="block w-full rounded border p-2" />
      </label>
      {allowResearch && <label className="block">Ảnh da nghiên cứu (tối đa 5)
        <input ref={fileInput} aria-label="Ảnh da trong hội thoại" type="file" multiple accept="image/png,image/jpeg,image/webp"
          disabled={!skinEnabled || busy} onChange={event => { setFiles(Array.from(event.target.files || [])); setError(''); }} />
      </label>}
      <button type="submit" disabled={busy || (!enabled && !(skinEnabled && files.length))} className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50">
        {busy ? 'Đang tìm bằng chứng…' : 'Gửi câu hỏi tri thức'}
      </button>
      <button type="button" disabled={busy} onClick={() => void clear()} className="ml-2 rounded border px-3 py-2">Xóa ngữ cảnh tri thức</button>
    </form>
    {error && <p role="alert">{error}</p>}
  </section>;
}

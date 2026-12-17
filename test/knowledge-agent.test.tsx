import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { apiClient } from '../src/services/config';
import { KnowledgeAgentPanel } from '../src/components/pages/KnowledgeAgentPanel';

const auth = vi.hoisted(() => ({ user: { id: 'owner-a', role: 'admin' } }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => auth }));
const mock = new MockAdapter(apiClient);
const envelope = (data: unknown) => ({ success: true, data });
beforeEach(() => {
  auth.user = { id: 'owner-a', role: 'admin' };
  mock.onGet('/assistant/knowledge/status').reply(200, envelope({ enabled: true }));
  mock.onGet('/assistant/skin-research/status').reply(200, envelope({ enabled: true }));
});
afterEach(() => { cleanup(); mock.reset(); });

it('uploads an image and uses the returned conversation for evidence follow-up', async () => {
  mock.onPost('/assistant/skin-research/analyze').reply(config => {
    expect(config.data).toBeInstanceOf(FormData);
    return [201, envelope({ answer: 'Các nhãn ứng viên chưa được xác nhận.', conversation_id: 'unit-conversation-001', escalated: true,
      skin_analysis: { images: [] }, citations: [] })];
  });
  mock.onPost('/assistant/knowledge/chat').reply(config => {
    expect(JSON.parse(config.data)).toEqual({ message: 'Bệnh này có lây không?', conversation_id: 'unit-conversation-001' });
    return [201, envelope({
      answer: 'Cần kiểm tra bằng chứng.',
      conversation_id: 'unit-conversation-001',
      lane: 'consultation_support',
      specialists_used: ['rag', 'evidence_validation'],
      total_latency_ms: 14.2,
      abstention_reasons: ['OUT_OF_SCOPE_LOW_RELEVANCE'],
      execution_trace: [
        { step: 'preflight_and_route', tool: 'lane:consultation_support', status: 'ok', latency_ms: 0.4 },
        { step: 'consultation_support_lane', tool: 'rag', status: 'completed', latency_ms: 13.8 },
      ],
      citations: [],
      escalated: true,
    })];
  });
  mock.onDelete('/assistant/knowledge/conversations/unit-conversation-001').reply(204);
  render(<KnowledgeAgentPanel />);
  const input = screen.getByLabelText('Ảnh da trong hội thoại') as HTMLInputElement;
  await waitFor(() => expect(input.disabled).toBe(false));
  fireEvent.change(input, { target: { files: [new File(['synthetic'], 'skin.png', { type: 'image/png' })] } });
  fireEvent.change(screen.getByLabelText('Câu hỏi tri thức hoặc ảnh da'), { target: { value: 'Tôi đang bị bệnh gì?' } });
  fireEvent.click(screen.getByText('Gửi câu hỏi tri thức'));
  await screen.findByText('Các nhãn ứng viên chưa được xác nhận.');
  fireEvent.change(screen.getByLabelText('Câu hỏi tri thức hoặc ảnh da'), { target: { value: 'Bệnh này có lây không?' } });
  fireEvent.click(screen.getByText('Gửi câu hỏi tri thức'));
  await screen.findByText('Cần kiểm tra bằng chứng.');
  expect(screen.getByText('Consultation Support (Tư vấn RAG/KG)')).toBeTruthy();
  expect(screen.getByText(/Agent Execution Trace & Explainability/)).toBeTruthy();
  expect(screen.getByText(/OUT_OF_SCOPE_LOW_RELEVANCE/)).toBeTruthy();
  fireEvent.click(screen.getByText('Xóa ngữ cảnh tri thức'));
  await waitFor(() => expect(screen.queryByText('Cần kiểm tra bằng chứng.')).toBeNull());
  expect(mock.history.post.filter(r => r.url?.endsWith('/analyze'))).toHaveLength(1);
});

it('does not expose research image upload to a customer and resets on account change', async () => {
  auth.user = { id: 'owner-a', role: 'customer' };
  mock.onPost('/assistant/knowledge/chat').reply(201, envelope({ answer: 'Một câu trả lời có nguồn.', conversation_id: 'unit-conversation-001', citations: [] }));
  const view = render(<KnowledgeAgentPanel />);
  expect(screen.queryByLabelText('Ảnh da trong hội thoại')).toBeNull();
  await waitFor(() => expect((screen.getByText('Gửi câu hỏi tri thức') as HTMLButtonElement).disabled).toBe(false));
  fireEvent.change(screen.getByLabelText('Câu hỏi tri thức hoặc ảnh da'), { target: { value: 'Tra cứu tài liệu' } });
  fireEvent.click(screen.getByText('Gửi câu hỏi tri thức'));
  await screen.findByText('Một câu trả lời có nguồn.');
  auth.user = { id: 'owner-b', role: 'customer' }; view.rerender(<KnowledgeAgentPanel />);
  expect(screen.queryByText('Một câu trả lời có nguồn.')).toBeNull();
});

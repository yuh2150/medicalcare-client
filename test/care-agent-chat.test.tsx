import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { apiClient } from '../src/services/config';
import { CareAgentPanel } from '../src/components/pages/CareAgentPanel';

const auth = vi.hoisted(() => ({ user: { id: 'patient-a', role: 'customer' } }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => auth }));
const mock = new MockAdapter(apiClient);
const envelope = (data: unknown) => ({ success: true, data });
const pending = { message: 'Xác nhận khám ngày 15/01 lúc 9 giờ?', conversation_id: 'conversation-1',
  confirmation_id: 'confirm-1', requires_confirmation: true, structured_data: {} };

beforeEach(() => { auth.user = { id: 'patient-a', role: 'customer' }; });
afterEach(() => { cleanup(); mock.reset(); });

function send(text: string) {
  fireEvent.change(screen.getByLabelText('Nhu cầu khám hoặc triệu chứng'), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: 'Gửi' }));
}

it('keeps conversation context and confirms a booking inside chat', async () => {
  mock.onPost('/assistant/agent/chat').replyOnce(201, envelope({
    message: 'Bạn muốn khám vào ngày nào?', conversation_id: 'conversation-1',
  })).onPost('/assistant/agent/chat').replyOnce(201, envelope(pending));
  mock.onPost('/assistant/agent/confirm').reply(201, envelope({
    message: 'Đã nhận kết quả đặt lịch từ Core', conversation_id: 'conversation-1',
    structured_data: { id: 'appointment-1', status: 'pending' },
  }));
  render(<CareAgentPanel />);
  send('Tôi muốn đặt lịch khám');
  await screen.findByText('Bạn muốn khám vào ngày nào?');
  expect(screen.getByText('Tôi muốn đặt lịch khám')).toBeTruthy();
  send('Ngày 15/01 lúc 9 giờ');
  fireEvent.click(await screen.findByRole('button', { name: 'Xác nhận thực hiện' }));
  await screen.findByText('Đã nhận kết quả đặt lịch từ Core');
  expect(JSON.parse(mock.history.post[1].data)).toEqual({
    message: 'Ngày 15/01 lúc 9 giờ', conversation_id: 'conversation-1',
  });
  expect(JSON.parse(mock.history.post[2].data)).toEqual({ confirmation_id: 'confirm-1', confirmed: true });
  expect(screen.queryByRole('button', { name: 'Xác nhận thực hiện' })).toBeNull();
});

it('does not resubmit a confirmation after an ambiguous network failure', async () => {
  mock.onPost('/assistant/agent/chat').reply(201, envelope(pending));
  mock.onPost('/assistant/agent/confirm').networkError();
  render(<CareAgentPanel />);
  send('Đặt lịch 9 giờ');
  fireEvent.click(await screen.findByRole('button', { name: 'Xác nhận thực hiện' }));
  expect((await screen.findByRole('alert')).textContent).toContain('kiểm tra trạng thái lịch hẹn');
  const button = screen.getByRole('button', { name: 'Đã gửi xác nhận' });
  expect((button as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(button);
  expect(mock.history.post.filter(request => request.url?.endsWith('/confirm'))).toHaveLength(1);
});

it('removes old confirmation buttons after an emergency and clears state on account change', async () => {
  mock.onPost('/assistant/agent/chat').replyOnce(201, envelope(pending))
    .onPost('/assistant/agent/chat').replyOnce(201, envelope({
      message: 'Hãy tìm trợ giúp khẩn cấp', conversation_id: 'conversation-1', status: 'emergency',
    }));
  const view = render(<CareAgentPanel />);
  send('Tìm lịch khám');
  await screen.findByRole('button', { name: 'Xác nhận thực hiện' });
  send('Có dấu hiệu nguy hiểm');
  await screen.findByText('Hãy tìm trợ giúp khẩn cấp');
  expect(screen.queryByRole('button', { name: 'Xác nhận thực hiện' })).toBeNull();
  auth.user = { id: 'patient-b', role: 'customer' };
  view.rerender(<CareAgentPanel />);
  await waitFor(() => expect(screen.queryByText('Hãy tìm trợ giúp khẩn cấp')).toBeNull());
});

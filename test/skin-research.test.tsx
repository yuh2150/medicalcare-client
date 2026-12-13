import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import SkinResearchPage from '../src/components/admin/pages/SkinResearchPage';
import { apiClient } from '../src/services/config';

const mock = new MockAdapter(apiClient);
afterEach(() => { cleanup(); mock.reset(); vi.restoreAllMocks(); });
it('keeps upload disabled when research is unavailable', async () => {
  mock.onGet('/assistant/skin-research/status').reply(200, { success: true, data: { enabled: false } });
  render(<SkinResearchPage />);
  expect(await screen.findByText('Chức năng thử nghiệm hiện đang tắt.')).toBeTruthy();
  expect((screen.getByLabelText('Ảnh kiểm thử') as HTMLInputElement).disabled).toBe(true);
});
it('displays abstention without presenting a diagnosis or raw confidence', async () => {
  mock.onGet('/assistant/skin-research/status').reply(200, { success: true, data: { enabled: true } });
  mock.onPost('/assistant/skin-research/predict').reply(200, { success: true, data: {
    status: 'ABSTAINED', abstained: true, release: 'BLOCKED', probabilities: { Eczema: .99 },
    explanation_status: 'EXPLANATION_UNAVAILABLE',
  } });
  render(<SkinResearchPage />);
  const input = screen.getByLabelText('Ảnh kiểm thử') as HTMLInputElement;
  await waitFor(() => expect(input.disabled).toBe(false));
  fireEvent.change(input, { target: { files: [new File(['fixture'], 'image.png', { type: 'image/png' })] } });
  fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra ảnh' }));
  expect(await screen.findByText(/Model từ chối kết luận/)).toBeTruthy();
  expect(screen.queryByText(/99%|Eczema/)).toBeNull();
});
it('rejects invalid files locally', async () => {
  mock.onGet('/assistant/skin-research/status').reply(200, { success: true, data: { enabled: true } });
  render(<SkinResearchPage />);
  const input = screen.getByLabelText('Ảnh kiểm thử') as HTMLInputElement;
  await waitFor(() => expect(input.disabled).toBe(false));
  fireEvent.change(input, { target: { files: [new File(['fixture'], 'report.pdf', { type: 'application/pdf' })] } });
  fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra ảnh' }));
  expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Chọn ảnh PNG, JPEG hoặc WebP tối đa 10 MB.');
  expect(mock.history.post).toHaveLength(0);
});

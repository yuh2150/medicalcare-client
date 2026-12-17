import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import { apiClient } from '../src/services/config';
import { DoctorPortalPage } from '../src/components/doctor/DoctorPortalPage';

const auth = vi.hoisted(() => ({
  user: { id: 'doc-user-1', name: 'BS. Minh', email: 'doctor@demo.medicalcare.local', role: 'doctor' },
  isAuthenticated: true,
  isLoading: false,
}));

vi.mock('../src/context/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const mock = new MockAdapter(apiClient);
const envelope = (data: unknown) => ({ success: true, data });

beforeEach(() => {
  auth.user = {
    id: 'doc-user-1',
    name: 'BS. Minh',
    email: 'doctor@demo.medicalcare.local',
    role: 'doctor',
  };
  auth.isAuthenticated = true;
  auth.isLoading = false;
});

afterEach(() => {
  cleanup();
  mock.reset();
});

it('blocks customer role from accessing Doctor Portal', () => {
  auth.user = {
    id: 'cust-1',
    name: 'Khách hàng',
    email: 'patient@demo.medicalcare.local',
    role: 'customer',
  };
  render(<DoctorPortalPage />);
  expect(screen.getByText('Truy cập bị từ chối')).toBeTruthy();
});

it('renders doctor appointments, plans, and submits clinical review decisions', async () => {
  mock.onGet('/appointments/doctor/me').reply(
    200,
    envelope({
      data: [
        {
          id: 'appt-1',
          customerName: 'Nguyễn Văn A',
          date: '2026-12-20',
          timeSlot: '09:00-10:00',
          status: 'pending',
        },
        {
          id: 'appt-2',
          customerName: 'Trần Thị B',
          date: '2026-12-20',
          timeSlot: '10:00-11:00',
          status: 'confirmed',
        },
      ],
    }),
  );
  mock.onGet('/plans/doctor/me').reply(
    200,
    envelope({
      data: [
        {
          id: 'plan-1',
          date: '2026-12-20',
          timeSlots: [{ time: '09:00-10:00', isBooked: true }],
        },
      ],
    }),
  );
  mock.onGet('/assistant/reviews').reply(
    200,
    envelope([
      {
        id: 'rev-1',
        title: 'Tóm tắt ca bệnh da liễu',
        status: 'pending_review',
        summary: 'Bản nháp chờ bác sĩ độc lập kiểm duyệt.',
      },
    ]),
  );
  mock.onPut('/appointments/appt-1/confirm').reply(200, envelope({ id: 'appt-1', status: 'confirmed' }));
  mock.onPut('/appointments/appt-2/confirm').reply(200, envelope({ id: 'appt-2', status: 'completed' }));
  mock.onPost('/assistant/reviews/rev-1/decision').reply(200, envelope({ id: 'rev-1', status: 'approved' }));

  render(<DoctorPortalPage />);
  await screen.findByText(/Nguyễn Văn A — 2026-12-20/);

  fireEvent.click(screen.getByText('Xác nhận lịch hẹn'));
  await screen.findByText('Đã xác nhận lịch hẹn thành công.');

  fireEvent.click(screen.getByText('Hoàn thành khám'));
  await screen.findByText('Đã hoàn thành buổi khám và mở luồng chăm sóc sau khám.');

  fireEvent.click(screen.getByText(/Lịch làm việc/));
  await screen.findByText('Ngày 2026-12-20');

  fireEvent.click(screen.getByText(/Kiểm duyệt lâm sàng/));
  await screen.findByText('Tóm tắt ca bệnh da liễu');
  fireEvent.click(screen.getByText('Phê duyệt'));
  await waitFor(() => expect(screen.getByText('Đã phê duyệt bản nháp lâm sàng.')).toBeTruthy());
});

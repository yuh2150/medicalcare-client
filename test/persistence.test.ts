import MockAdapter from 'axios-mock-adapter';
import { afterEach, describe, expect, it } from 'vitest';
import { apiClient, TokenManager } from '../src/services/config';
import { contentApi } from '../src/services/contentApi';
import { dashboardApi } from '../src/services/dashboardApi';
import { bookAppointment } from '../src/services/booking';

const mock = new MockAdapter(apiClient),
  envelope = (data: unknown) => ({ success: true, data });
afterEach(() => {
  mock.reset();
  TokenManager.clearTokens();
});
describe('M10 persistent services', () => {
  it('waits for server acknowledgement and never substitutes a successful contact on failure', async () => {
    const input = {
      name: 'Contact',
      email: 'test@example.com',
      phone: '0901234567',
      subject: 'Booking',
      message: 'Please contact me',
    };
    mock
      .onPost('/contacts', input)
      .reply(503, { message: 'Storage unavailable' });
    await expect(contentApi.contact(input)).rejects.toThrow();
    mock
      .onPost('/contacts', input)
      .reply(201, envelope({ id: 'contact-id', received: true }));
    expect(await contentApi.contact(input)).toEqual({
      id: 'contact-id',
      received: true,
    });
  });
  it('propagates dashboard failures and validates real summary/chart contracts', async () => {
    mock.onGet('/dashboard/stats').reply(500);
    await expect(dashboardApi.getDashboardStats()).rejects.toThrow();
    const metric = { total: 3, today: 1, growth: null };
    mock.onGet('/dashboard/stats').reply(
      200,
      envelope({
        orderStatuses: {
          pending: 1,
          confirmed: 1,
          completed: 1,
          cancelled: 0,
        },
        orders: metric,
        revenue: metric,
        patients: { total: 2, new: 1, growth: 100 },
        bookings: { total: 2, today: 1, pending: 1 },
      }),
    );
    expect((await dashboardApi.getDashboardStats()).revenue).toEqual(metric);
    mock.onGet('/dashboard/chart').reply(
      200,
      envelope({
        labels: [],
        values: [],
        series: [
          { date: '2027-01-01', orders: 1, revenue: 250000, patients: 1 },
        ],
      }),
    );
    expect(await dashboardApi.getChartData()).toEqual([
      { date: '2027-01-01', orders: 1, revenue: 250000, patients: 1 },
    ]);
  });
  it('uses server pagination and omits empty filters without dropping page/limit', async () => {
    mock.onGet('/articles').reply((config) => {
      expect(config.params).toEqual({
        page: 2,
        limit: 10,
        status: 'published',
      });
      return [
        200,
        envelope({
          data: [],
          pagination: {
            page: 2,
            limit: 10,
            total: 15,
            totalPages: 2,
            hasNext: false,
            hasPrev: true,
          },
        }),
      ];
    });
    expect(
      (
        await contentApi.articles({
          page: 2,
          limit: 10,
          status: 'published',
          search: '',
        })
      ).pagination.total,
    ).toBe(15);
  });
});
it('L02/M02 shares a strict booking adapter, preserving the selected plan date', async () => {
  const booking = {
    planId: 'p1',
    timeSlot: { time: '09:00-10:00', isBooked: false },
    patientInfo: {
      name: 'Patient',
      phone: '0901234567',
      email: '',
      notes: 'Checkup',
    },
  };
  expect(() => bookAppointment('u1', 'd1', [], booking)).toThrow(
    'Không tìm thấy',
  );
  const record = {
    id: 'a1',
    doctorId: 'd1',
    customerId: 'u1',
    planId: 'p1',
    date: '2027-01-01',
    timeSlot: '09:00-10:00',
    status: 'pending',
    createdAt: '2027-01-01',
    updatedAt: '2027-01-01',
  };
  mock.onPost('/appointments').reply((config) => {
    expect(JSON.parse(config.data)).toMatchObject({
      date: '2027-01-01',
      planId: 'p1',
      customerId: 'u1',
      timeSlot: '09:00-10:00',
    });
    return [201, envelope({ id: 'a1' })];
  });
  mock.onGet('/appointments/a1').reply(200, envelope(record));
  expect(
    (
      await bookAppointment(
        'u1',
        'd1',
        [{ id: 'p1', date: '2027-01-01' }],
        booking,
      )
    ).id,
  ).toBe('a1');
});

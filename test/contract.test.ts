import MockAdapter from 'axios-mock-adapter';
import { afterEach, describe, expect, it } from 'vitest';
import {
  apiClient,
  apiBaseUrl,
  unwrapEnvelope,
  TokenManager,
} from '../src/services/config';
import { userAuthApi } from '../src/services/userAuthApi';
import appointmentApi from '../src/services/appointmentApi';
import { doctorSchema, toPublicDoctor } from '../src/services/models';
import { specialistApi } from '../src/services/specialistApi';
import { z } from 'zod';

it('M07 loads later specialty pages so selection lists are not truncated at 100 records', async () => {
  const records = Array.from({ length: 101 }, (_, index) => ({
    id: 'specialty-' + index,
    name: 'Specialty ' + index,
    createdAt: '2027-01-01',
    updatedAt: '2027-01-01',
  }));
  mock.onGet('/specialists').reply((config) => {
    const { page } = z
      .object({ page: z.number(), limit: z.literal(100) })
      .parse(config.params);
    return [
      200,
      envelope({
        data: records.slice((page - 1) * 100, page * 100),
        pagination: {
          page,
          limit: 100,
          total: 101,
          totalPages: 2,
          hasNext: page === 1,
          hasPrev: page === 2,
        },
      }),
    ];
  });
  const result = await specialistApi.getAllSpecialists();
  expect(result).toHaveLength(101);
  expect(result.at(-1)?.id).toBe('specialty-100');
  expect(mock.history.get).toHaveLength(2);
});

const mock = new MockAdapter(apiClient);
const envelope = (data: unknown) => ({
  success: true,
  data,
  timestamp: new Date().toISOString(),
  path: '/api/v1',
});
afterEach(() => {
  mock.reset();
  TokenManager.clearTokens();
});

describe('H03/H04 API contract', () => {
  it('normalizes an origin and rejects missing response envelopes', () => {
    expect(apiBaseUrl('https://api.example.com/')).toBe(
      'https://api.example.com/api/v1',
    );
    expect(apiBaseUrl('/api/v1')).toBe('/api/v1');
    expect(() => unwrapEnvelope({ user: {} })).toThrow('contract');
  });
  it('uses the versioned client and unwraps auth data exactly once', async () => {
    mock.onPost('/auth/login').reply(
      200,
      envelope({
        user: {
          id: 'u1',
          name: 'Test',
          email: 'test@example.com',
          role: 'customer',
          status: 'active',
        },
        accessToken: 'access',
        refreshToken: 'refresh',
      }),
    );
    const response = await userAuthApi.login({
      email: 'test@example.com',
      password: 'StrongPassword123',
    });
    expect(response.user.id).toBe('u1');
    expect(TokenManager.getRefreshToken()).toBe('refresh');
    expect(mock.history.post[0].url).toBe('/auth/login');
  });
});

describe('H05/M02/M03/M04 appointment contract', () => {
  const record = {
    _id: 'a1',
    doctorId: { _id: 'd1', name: 'Doctor' },
    customerId: { _id: 'u1', name: 'Test' },
    planId: 'p1',
    date: '2027-01-01',
    timeSlot: '09:00-10:00',
    status: 'pending',
    createdAt: '2027-01-01',
    updatedAt: '2027-01-01',
  };
  it('loads only the current customer endpoint with the pending status', async () => {
    mock.onGet('/appointments/customer/u1').reply(
      200,
      envelope({
        data: [record],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      }),
    );
    expect(
      (await appointmentApi.getMyAppointments('u1')).data[0],
    ).toMatchObject({ id: 'a1', status: 'pending', doctorName: 'Doctor' });
  });
  it('sends a status body to confirm and uses update for completion', async () => {
    mock
      .onPut('/appointments/a1/confirm', { status: 'confirmed' })
      .reply(200, envelope(record));
    mock.onGet('/appointments/a1').reply(200, envelope(record));
    await appointmentApi.confirmAppointment('a1');
    expect(JSON.parse(mock.history.put[0].data)).toEqual({
      status: 'confirmed',
    });
    mock
      .onPut('/appointments/a1', { status: 'completed', diagnosis: 'Recorded' })
      .reply(200, envelope(record));
    await appointmentApi.completeAppointment('a1', { diagnosis: 'Recorded' });
    expect(mock.history.put[1].url).toBe('/appointments/a1');
  });
});

it('M05 maps doctor IDs and specialty names without fabricating clinical fields', () => {
  const doctor = doctorSchema.parse({
    doctorId: 'd1',
    name: 'Doctor',
    specialtyId: 's1',
    specialtyName: 'Cardiology',
    academicTitle: 'Bác sĩ',
    academicDegree: 'Bác sĩ Y khoa',
    status: 'active',
    createdAt: '2027-01-01',
    updatedAt: '2027-01-01',
  });
  expect(toPublicDoctor(doctor)).toMatchObject({
    id: 'd1',
    specialty: 'Cardiology',
  });
  expect(() =>
    doctorSchema.parse({ doctorId: 'd1', name: 'Doctor' }),
  ).toThrow();
});

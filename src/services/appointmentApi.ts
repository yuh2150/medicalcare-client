import type { ApiFilter, Appointment, AppointmentStatus } from '@/types/admin';
import { z } from 'zod';
import { apiClient } from './config';
import { appointmentSchema, parsePage } from './models';
import { bulk } from './result';
export interface CreateAppointmentRequest {
  customerId?: string;
  doctorId: string;
  planId: string;
  date: string;
  timeSlot: string;
  reason?: string;
  notes?: string;
}
export interface UpdateAppointmentRequest extends Partial<CreateAppointmentRequest> {
  status?: AppointmentStatus;
  diagnosis?: string;
  prescription?: string;
  fee?: number;
}
export interface AppointmentFilter extends ApiFilter {
  doctorId?: string;
  customerId?: string;
  status?: AppointmentStatus;
  dateFrom?: string;
  dateTo?: string;
  specialtyId?: string;
}
export interface BulkAppointmentAction {
  action: 'confirm' | 'cancel' | 'complete' | 'delete';
  ids: string[];
}
const endpoint = (id: string) => '/appointments/' + encodeURIComponent(id);
const readAppointment = async (id: string): Promise<Appointment> =>
  appointmentSchema.parse((await apiClient.get<unknown>(endpoint(id))).data);
const appointmentApi = {
  async getAppointments(filter: AppointmentFilter = { page: 1, limit: 10 }) {
    return parsePage(
      appointmentSchema,
      (await apiClient.get<unknown>('/appointments', { params: filter })).data,
    );
  },
  async getMyAppointments(
    customerId: string,
    filter: { page?: number; limit?: number; status?: AppointmentStatus } = {},
  ) {
    return parsePage(
      appointmentSchema,
      (
        await apiClient.get<unknown>(
          '/appointments/customer/' + encodeURIComponent(customerId),
          { params: { page: 1, limit: 10, ...filter } },
        )
      ).data,
    );
  },
  getAppointment: readAppointment,
  async createAppointment(input: CreateAppointmentRequest) {
    const response = await apiClient.post<unknown>('/appointments', {
      ...input,
      date: input.date.slice(0, 10),
    });
    return readAppointment(
      z.object({ id: z.string().min(1) }).parse(response.data).id,
    );
  },
  async updateAppointment(id: string, input: UpdateAppointmentRequest) {
    await apiClient.put(endpoint(id), {
      ...input,
      ...(input.date ? { date: input.date.slice(0, 10) } : {}),
    });
    return readAppointment(id);
  },
  async deleteAppointment(id: string) {
    await apiClient.delete(endpoint(id));
  },
  async confirmAppointment(id: string) {
    await apiClient.put(endpoint(id) + '/confirm', { status: 'confirmed' });
    return readAppointment(id);
  },
  async cancelAppointment(id: string, reason?: string) {
    await apiClient.put(endpoint(id) + '/cancel', { reason });
    return readAppointment(id);
  },
  async completeAppointment(
    id: string,
    input: { diagnosis?: string; prescription?: string; notes?: string },
  ) {
    await apiClient.put(endpoint(id), { ...input, status: 'completed' });
    return readAppointment(id);
  },
  async bulkAction(input: BulkAppointmentAction) {
    const result = await bulk(input.ids, (id) =>
      input.action === 'delete'
        ? appointmentApi.deleteAppointment(id)
        : input.action === 'confirm'
          ? appointmentApi.confirmAppointment(id)
          : input.action === 'cancel'
            ? appointmentApi.cancelAppointment(id)
            : appointmentApi.completeAppointment(id, {}),
    );
    if (!result.success) throw new Error(result.message);
  },
  async getStats() {
    return z
      .object({
        total: z.number(),
        pending: z.number(),
        confirmed: z.number(),
        completed: z.number(),
        cancelled: z.number(),
      })
      .parse((await apiClient.get<unknown>('/appointments/statistics')).data);
  },
};
export default appointmentApi;

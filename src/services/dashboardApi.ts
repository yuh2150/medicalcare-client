import { z } from 'zod';
import { apiClient } from './config';
import { contentApi } from './contentApi';
import { userApi } from './userApi';
const metric = z.object({
  total: z.number(),
  today: z.number(),
  growth: z.number().nullable(),
});
const stats = z.object({
  orderStatuses: z.object({
    pending: z.number(),
    confirmed: z.number(),
    completed: z.number(),
    cancelled: z.number(),
  }),
  orders: metric,
  revenue: metric,
  patients: z.object({
    total: z.number(),
    new: z.number(),
    growth: z.number().nullable(),
  }),
  bookings: z.object({
    total: z.number(),
    today: z.number(),
    pending: z.number(),
  }),
});
const point = z.object({
  date: z.iso.date(),
  orders: z.number(),
  revenue: z.number(),
  patients: z.number(),
});
export const dashboardApi = {
  async getDashboardStats() {
    return stats.parse((await apiClient.get<unknown>('/dashboard/stats')).data);
  },
  async getChartData() {
    return z
      .object({ series: z.array(point) })
      .parse((await apiClient.get<unknown>('/dashboard/chart')).data).series;
  },
  async getRecentActivities(limit = 10) {
    const page = await contentApi.audit({ page: 1, limit });
    return page.data.map((event) => ({
      id: event.id,
      action: event.action,
      description: event.message,
      userId: event.userId,
      userName: event.userName,
      timestamp: event.createdAt,
      type:
        (
          {
            CREATE: 'create',
            UPDATE: 'update',
            DELETE: 'delete',
            LOGIN: 'login',
          } as const
        )[event.action as 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN'] ??
        ('other' as const),
      resourceType: event.entity,
      resourceId: event.entityId,
    }));
  },
  async getPatients(filter: { page?: number; limit?: number }) {
    return userApi.getUsers({
      page: filter.page ?? 1,
      limit: filter.limit ?? 10,
      role: 'customer',
    });
  },
};

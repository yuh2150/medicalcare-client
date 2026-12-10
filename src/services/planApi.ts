import type { ApiFilter, BulkAction, Plan } from '@/types/admin';
import { collectPages } from './collect-pages';
import { apiClient } from './config';
import { pick, resource } from './crud';
import { parsePage, planSchema } from './models';
import { bulk } from './result';
const plans = resource('/plans', planSchema);
const payload = (input: Partial<Plan>) => ({
  ...pick(input, ['doctorId', 'date', 'timeSlots', 'notes']),
  ...(input.date ? { date: input.date.slice(0, 10) } : {}),
  ...(input.timeSlots
    ? { timeSlots: input.timeSlots.map((slot) => ({ time: slot.time })) }
    : {}),
});
export const planApi = {
  getPlans: (filter: ApiFilter) => plans.list(filter),
  getPlanById: plans.get,
  getPlansCount: plans.count,
  async getPlansByDoctor(id: string) {
    return collectPages(async (page) =>
      parsePage(
        planSchema,
        (
          await apiClient.get<unknown>(
            '/doctors/' + encodeURIComponent(id) + '/schedule',
            { params: { page, limit: 100 } },
          )
        ).data,
      ),
    );
  },
  createPlan: (
    input: Omit<Plan, 'id' | 'createdAt' | 'updatedAt' | 'doctor'>,
  ) => plans.create(payload(input)),
  updatePlan: (id: string, input: Partial<Plan>) =>
    plans.update(id, payload(input)),
  deletePlan: plans.remove,
  bulkAction: (action: BulkAction) =>
    bulk(action.ids, async (id) => {
      if (action.action !== 'delete') throw new Error('Hành động không hợp lệ');
      const result = await plans.remove(id);
      if (!result.success) throw new Error(result.message);
    }),
};

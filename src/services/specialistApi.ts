import type { BulkAction } from '@/types/admin';
import type { SpecialistFilter, Specialty } from '@/types/specialist';
import { pick, resource } from './crud';
import { specialtySchema } from './models';
import { bulk } from './result';
import { collectPages } from './collect-pages';
const specialists = resource('/specialists', specialtySchema);
export const specialistApi = {
  getAllSpecialists: () =>
    collectPages((page) => specialists.list({ page, limit: 100 })),
  getSpecialists: (
    filter: SpecialistFilter & { page?: number; limit?: number },
  ) => specialists.list(filter),
  getSpecialistById: specialists.get,
  getSpecialistsCount: specialists.count,
  createSpecialist: (
    input: Omit<Specialty, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>,
  ) => specialists.create(pick(input, ['name', 'image', 'description'])),
  updateSpecialist: (id: string, input: Partial<Specialty>) =>
    specialists.update(id, pick(input, ['name', 'image', 'description'])),
  deleteSpecialist: specialists.remove,
  bulkAction: (action: BulkAction) =>
    bulk(action.ids, async (id) => {
      if (action.action !== 'delete')
        throw new Error('Chuyên khoa không có trạng thái kích hoạt trong API');
      const result = await specialists.remove(id);
      if (!result.success) throw new Error(result.message);
    }),
};

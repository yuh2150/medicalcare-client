import type { ApiFilter, BulkAction, Doctor } from '@/types/admin';
import { collectPages } from './collect-pages';
import { apiClient } from './config';
import { pick, resource } from './crud';
import { doctorSchema, parsePage } from './models';
import { bulk } from './result';
const doctors = resource('/doctors', doctorSchema);
const fields = [
  'name',
  'email',
  'phone',
  'specialtyId',
  'academicTitle',
  'academicDegree',
  'description',
  'membership',
  'training',
  'experience',
  'avatar',
  'additionalImages',
  'consultationFee',
  'status',
] as const;
export const doctorApi = {
  getDoctors: (filter: ApiFilter) => doctors.list(filter),
  getDoctorById: doctors.get,
  async getDoctorsBySpecialty(id: string) {
    return collectPages(async (page) =>
      parsePage(
        doctorSchema,
        (
          await apiClient.get<unknown>(
            '/doctors/specialty/' + encodeURIComponent(id),
            { params: { page, limit: 100 } },
          )
        ).data,
      ),
    );
  },
  async getDoctorsBySpecialtyName(name: string) {
    return (await doctors.list({ page: 1, limit: 100, specialty: name })).data;
  },
  createDoctor: (input: Omit<Doctor, 'id' | 'createdAt' | 'updatedAt'>) =>
    doctors.create(pick(input, fields)),
  updateDoctor: (id: string, input: Partial<Doctor>) =>
    doctors.update(id, pick(input, fields)),
  deleteDoctor: doctors.remove,
  bulkAction: (action: BulkAction) =>
    bulk(action.ids, async (id) => {
      const result =
        action.action === 'delete'
          ? await doctors.remove(id)
          : await doctors.update(id, {
              status: action.action === 'activate' ? 'active' : 'inactive',
            });
      if (!result.success) throw new Error(result.message);
    }),
};

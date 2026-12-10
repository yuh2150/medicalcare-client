import type {
  AdminUser,
  Appointment,
  Doctor,
  PaginatedResponse,
  Specialty,
} from '@/types/admin';
import { z } from 'zod';

const idFields = { id: z.string().optional(), _id: z.string().optional() };
const identified = z
  .object(idFields)
  .refine((value) => Boolean(value.id || value._id), 'Missing resource ID');
export function resourceId(value: unknown): string {
  const resource = identified.parse(value);
  return resource.id || resource._id || '';
}
const ref = z.union([
  z.string(),
  z.object({
    _id: z.string(),
    name: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().optional(),
  }),
]);
const refId = (value: z.infer<typeof ref> | null | undefined) =>
  typeof value === 'string' ? value : (value?._id ?? '');
const refName = (value: z.infer<typeof ref> | null | undefined) =>
  typeof value === 'object' ? (value?.name ?? '') : '';
const optionalText = z
  .string()
  .nullish()
  .transform((value) => value ?? undefined);

export const userSchema = z
  .object({
    ...idFields,
    name: z.string(),
    email: z.string(),
    phone: optionalText,
    role: z.enum(['admin', 'doctor', 'customer']),
    status: z.enum(['active', 'inactive']),
    avatar: optionalText,
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .transform(
    (value) => ({ ...value, id: resourceId(value) }) satisfies AdminUser,
  );

export const doctorSchema = z
  .object({
    ...idFields,
    doctorId: z.string().optional(),
    name: z.string(),
    email: optionalText,
    phone: optionalText,
    specialtyId: ref.nullish(),
    specialtyName: optionalText,
    academicTitle: z.enum([
      'Giáo sư',
      'Phó Giáo sư',
      'Tiến sĩ',
      'Thạc sĩ',
      'Bác sĩ',
      'Bác sĩ Chuyên khoa I',
      'Bác sĩ Chuyên khoa II',
    ]),
    academicDegree: z.enum([
      'Tiến sĩ Y khoa',
      'Thạc sĩ Y khoa',
      'Bác sĩ Y khoa',
      'Cử nhân Y khoa',
    ]),
    description: optionalText,
    membership: optionalText,
    training: optionalText,
    experience: optionalText,
    avatar: optionalText,
    additionalImages: z.array(z.string()).optional(),
    consultationFee: z.number().optional(),
    status: z.enum(['active', 'inactive', 'on_leave', 'retired']),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .transform(
    (value) =>
      ({
        ...value,
        id: resourceId({ ...value, id: value.id ?? value.doctorId }),
        specialtyId: refId(value.specialtyId),
        specialty: value.specialtyId
          ? {
              id: refId(value.specialtyId),
              name: value.specialtyName ?? refName(value.specialtyId),
            }
          : undefined,
      }) satisfies Doctor,
  );

export const specialtySchema = z
  .object({
    ...idFields,
    name: z.string(),
    image: optionalText,
    description: optionalText,
    createdAt: z.string(),
    updatedAt: z.string(),
    doctors: z
      .array(
        z.object({
          ...idFields,
          name: z.string(),
          title: z.string().optional(),
          avatar: z.string().optional(),
        }),
      )
      .optional(),
  })
  .transform(
    (value) => ({ ...value, id: resourceId(value) }) satisfies Specialty,
  );

export const planSchema = z
  .object({
    ...idFields,
    doctorId: z.string(),
    date: z.string(),
    timeSlots: z.array(
      z.object({
        time: z.string(),
        isBooked: z.boolean(),
        bookedBy: z.string().optional(),
      }),
    ),
    notes: optionalText,
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .transform((value) => ({
    ...value,
    id: resourceId(value),
    date: value.date.slice(0, 10),
  }));

export const appointmentSchema = z
  .object({
    ...idFields,
    doctorId: ref.nullable(),
    customerId: ref.nullable(),
    planId: ref.nullish(),
    date: z.string(),
    timeSlot: z.string(),
    status: z.enum([
      'pending',
      'confirmed',
      'in-progress',
      'completed',
      'cancelled',
      'no-show',
    ]),
    cancelReason: optionalText,
    reason: optionalText,
    notes: optionalText,
    diagnosis: optionalText,
    prescription: optionalText,
    fee: z.number().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .transform(
    (value) =>
      ({
        ...value,
        id: resourceId(value),
        _id: resourceId(value),
        doctorId: refId(value.doctorId),
        doctorName: refName(value.doctorId),
        customerId: refId(value.customerId),
        customerName: refName(value.customerId),
        customerPhone:
          typeof value.customerId === 'object'
            ? value.customerId?.phone
            : undefined,
        planId: refId(value.planId),
        specialtyName: '',
        date: value.date.slice(0, 10),
      }) satisfies Appointment,
  );

const paginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});
export function parsePage<S extends z.ZodType>(
  schema: S,
  value: unknown,
): PaginatedResponse<z.output<S>> {
  return z
    .object({ data: z.array(schema), pagination: paginationSchema })
    .parse(value);
}
/** Used only by legacy array endpoints until their server pagination is deployed. */
export function parseList<S extends z.ZodType>(
  schema: S,
  value: unknown,
): z.output<S>[] {
  return z.array(schema).parse(value);
}

export type PlanResponse = z.output<typeof planSchema>;
export function toPublicDoctor(doctor: Doctor): import('@/types').Doctor {
  return {
    ...doctor,
    specialty: doctor.specialty?.name ?? '',
    academicRank: doctor.academicTitle,
  };
}

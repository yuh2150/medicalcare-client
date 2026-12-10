import type { ApiFilter, Article, ImageFile } from '@/types/admin';
import { z } from 'zod';
import { apiClient } from './config';
import { pick } from './crud';
import { parsePage } from './models';

const ids = { id: z.string(), _id: z.string().optional() };
const dates = { createdAt: z.string(), updatedAt: z.string() };
const article = z.object({
  ...ids,
  ...dates,
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().optional(),
  content: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  categoryName: z.string().optional(),
  featuredImage: z.string().optional(),
  tags: z.array(z.string()),
  status: z.enum(['draft', 'published', 'archived']),
  publishedAt: z.string().optional(),
  viewsCount: z.number(),
  likesCount: z.number(),
  commentsCount: z.number(),
});
const image = z.object({
  ...ids,
  ...dates,
  filename: z.string(),
  originalName: z.string(),
  mimeType: z.string(),
  size: z.number(),
  url: z.string(),
  thumbnailUrl: z.string().optional(),
  alt: z.string().optional(),
  category: z.string().optional(),
  uploadedBy: z.string(),
  uploaderName: z.string(),
});
const audit = z.object({
  ...ids,
  createdAt: z.string(),
  action: z.string(),
  entity: z.string(),
  entityId: z.string(),
  userId: z.string(),
  userName: z.string(),
  userRole: z.enum(['admin', 'doctor', 'customer', 'anonymous']),
  level: z.enum(['info', 'success', 'warning', 'error']),
  message: z.string(),
  details: z.object({ ip: z.string(), userAgent: z.string() }),
});
export const orderSchema = z.object({
  ...ids,
  ...dates,
  patientId: z.string(),
  patientName: z.string(),
  doctorId: z.string().optional(),
  doctorName: z.string().optional(),
  type: z.enum(['consultation', 'medicine', 'package']),
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      quantity: z.number(),
      price: z.number(),
      total: z.number(),
    }),
  ),
  totalAmount: z.number(),
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
  paymentStatus: z.enum(['pending', 'paid', 'refunded']),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
});

export const contentApi = {
  async articles(params: ApiFilter) {
    return parsePage(
      article,
      (await apiClient.get<unknown>('/articles', { params })).data,
    );
  },
  async saveArticle(id: string | undefined, input: Partial<Article>) {
    const payload = pick(input, [
      'title',
      'slug',
      'excerpt',
      'content',
      'authorName',
      'categoryName',
      'featuredImage',
      'tags',
      'status',
    ]);
    return article.parse(
      (id
        ? await apiClient.put<unknown>('/articles/' + id, payload)
        : await apiClient.post<unknown>('/articles', payload)
      ).data,
    );
  },
  async deleteArticle(id: string) {
    await apiClient.delete('/articles/' + id);
  },
  async images(params: ApiFilter) {
    return parsePage(
      image,
      (await apiClient.get<unknown>('/images', { params })).data,
    );
  },
  async uploadImage(file: File) {
    const form = new FormData();
    form.append('file', file);
    return image.parse((await apiClient.post<unknown>('/images', form)).data);
  },
  async saveImage(id: string, input: Partial<ImageFile>) {
    return image.parse(
      (
        await apiClient.put<unknown>(
          '/images/' + id,
          pick(input, ['originalName', 'alt', 'category']),
        )
      ).data,
    );
  },
  async deleteImage(id: string) {
    await apiClient.delete('/images/' + id);
  },
  async audit(params: ApiFilter) {
    return parsePage(
      audit,
      (await apiClient.get<unknown>('/audit-logs', { params })).data,
    );
  },
  async contact(input: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) {
    return z
      .object({ id: z.string(), received: z.literal(true) })
      .parse((await apiClient.post<unknown>('/contacts', input)).data);
  },
};
export type ArticleInput = Partial<Article>;
export type PersistedAuditLog = z.infer<typeof audit>;
export type PersistedImage = z.infer<typeof image>;
export type PersistedOrder = z.infer<typeof orderSchema>;

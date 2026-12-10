import { z } from 'zod';
import { apiClient } from './config';
import { parsePage } from './models';

const news = z.object({
  id: z.string().min(1), slug: z.string(), title: z.string(), excerpt: z.string(),
  author: z.string().optional(), featuredImage: z.string().optional(),
  tags: z.array(z.string()), publishedAt: z.iso.datetime(),
});
export const newsApi = {
  async list(params: { page?: number; limit?: number; search?: string } = {}) {
    return parsePage(news, (await apiClient.get<unknown>('/news', { params })).data);
  },
  async detail(id: string) {
    return news.extend({ content: z.string() }).parse(
      (await apiClient.get<unknown>('/news/' + encodeURIComponent(id))).data,
    );
  },
};

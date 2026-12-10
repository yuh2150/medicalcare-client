import type { PaginatedResponse } from '@/types/admin';
export async function collectPages<T>(
  fetchPage: (page: number) => Promise<PaginatedResponse<T>>,
): Promise<T[]> {
  const first = await fetchPage(1),
    items = [...first.data];
  for (let page = 2; page <= first.pagination.totalPages; page++)
    items.push(...(await fetchPage(page)).data);
  return items;
}

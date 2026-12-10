import { z } from 'zod';
import { apiClient } from './config';
import { parsePage } from './models';
import { mutation } from './result';

export function pick<T extends object, K extends keyof T>(
  input: T,
  keys: readonly K[],
): Pick<T, K> {
  const output = {} as Pick<T, K>;
  for (const key of keys)
    if (input[key] !== undefined) output[key] = input[key];
  return output;
}

export function resource<S extends z.ZodType>(endpoint: string, schema: S) {
  return {
    async list(params: object) {
      return parsePage(
        schema,
        (await apiClient.get<unknown>(endpoint, { params })).data,
      );
    },
    async get(id: string) {
      return schema.parse(
        (await apiClient.get<unknown>(endpoint + '/' + encodeURIComponent(id)))
          .data,
      );
    },
    create(input: object) {
      return mutation(
        async () =>
          schema.parse((await apiClient.post<unknown>(endpoint, input)).data),
        'Tạo thành công',
      );
    },
    update(id: string, input: object) {
      return mutation(
        async () =>
          schema.parse(
            (
              await apiClient.put<unknown>(
                endpoint + '/' + encodeURIComponent(id),
                input,
              )
            ).data,
          ),
        'Cập nhật thành công',
      );
    },
    remove(id: string) {
      return mutation(async () => {
        await apiClient.delete(endpoint + '/' + encodeURIComponent(id));
      }, 'Xóa thành công');
    },
    async count(): Promise<{ count: number }> {
      return z
        .object({ count: z.number() })
        .parse((await apiClient.get<unknown>(endpoint + '/stats/count')).data);
    },
  };
}

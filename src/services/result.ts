import { errorMessage } from './config';
export interface MutationResult<T> {
  success: boolean;
  data?: T;
  message: string;
}
export async function mutation<T>(
  work: () => Promise<T>,
  message: string,
): Promise<MutationResult<T>> {
  try {
    return { success: true, data: await work(), message };
  } catch (error: unknown) {
    return { success: false, message: errorMessage(error) };
  }
}
export async function bulk(
  ids: string[] | undefined,
  work: (id: string) => Promise<unknown>,
): Promise<MutationResult<void>> {
  if (!ids?.length)
    return { success: false, message: 'Không có mục nào được chọn' };
  const results = await Promise.allSettled(ids.map(work));
  const failures = results.flatMap((result, index) =>
    result.status === 'rejected'
      ? [ids[index] + ': ' + errorMessage(result.reason)]
      : [],
  );
  return {
    success: failures.length === 0,
    message: failures.length ? failures.join('; ') : 'Thực hiện thành công',
  };
}

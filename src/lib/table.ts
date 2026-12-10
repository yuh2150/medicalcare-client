export function getCell<T>(record: T, key: keyof T | string): unknown {
  if (typeof record !== 'object' || record === null || !(key in record))
    return undefined;
  const value: unknown = Reflect.get(record, key);
  return value;
}

export function selectKey<T extends object>(
  options: T,
  input: string,
): keyof T {
  if (!Object.prototype.hasOwnProperty.call(options, input))
    throw new Error('Lựa chọn không hợp lệ');
  return input as keyof T;
}

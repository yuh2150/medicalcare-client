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
export function tableSelection<T>(
  rows: T[],
  selection?: { selectedKeys: string[]; getRowKey: (row: T) => string },
) {
  const selectedKeys = new Set(selection?.selectedKeys ?? []);
  let count = 0;
  if (selection) {
    for (const row of rows) {
      if (selectedKeys.has(selection.getRowKey(row))) count++;
    }
  }
  return {
    selectedKeys,
    isAllSelected: rows.length > 0 && count === rows.length,
    isIndeterminate: count > 0 && count < rows.length,
  };
}


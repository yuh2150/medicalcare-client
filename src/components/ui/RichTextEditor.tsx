'use client';
import dynamic from 'next/dynamic';
import { useId, useState } from 'react';
const Engine = dynamic(
  () =>
    import('./RichTextEditorEngine').then(
      (module) => module.RichTextEditorEngine,
    ),
  {
    ssr: false,
    loading: () => (
      <p className="p-4 text-gray-500" role="status">
        Đang tải trình soạn thảo…
      </p>
    ),
  },
);
interface Props {
  value?: string;
  onChange?: (data: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  label?: string;
  error?: string;
  helperText?: string;
}
export function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Nhập nội dung...',
  disabled = false,
  className = '',
  label,
  error,
  helperText,
}: Props) {
  const id = useId(),
    [editorError, setEditorError] = useState<string | null>(null);
  return (
    <div className={className}>
      {label && (
        <p id={id} className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </p>
      )}
      <div
        className={
          'rounded-lg overflow-hidden shadow-sm ' +
          (error
            ? 'ring-2 ring-red-300'
            : 'ring-1 ring-gray-300 focus-within:ring-2 focus-within:ring-blue-500')
        }
      >
        <Engine
          value={value}
          onChange={onChange}
          placeholder={label || placeholder}
          disabled={disabled}
          onError={(error) => setEditorError(error.message)}
        />
      </div>
      {(error || editorError) && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error || editorError}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-2 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
}

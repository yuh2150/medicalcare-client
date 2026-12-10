'use client';
import { sanitizeHtml } from '@/lib/sanitize';
import { TableKit } from '@tiptap/extension-table';
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect } from 'react';
interface RichTextEditorEngineProps {
  value?: string;
  onChange?: (data: string) => void;
  placeholder?: string;
  disabled?: boolean;
  onReady?: (editor: Editor) => void;
  onError?: (error: Error) => void;
}
/** Retains the existing wrapper contract while using the MIT-licensed Tiptap engine. */
export function RichTextEditorEngine({
  value = '',
  onChange,
  placeholder = 'Nhập nội dung...',
  disabled = false,
  onReady,
  onError,
}: RichTextEditorEngineProps) {
  const editor = useEditor({
    extensions: [StarterKit, TableKit],
    content: sanitizeHtml(value, { enableTables: true }),
    immediatelyRender: false,
    editable: !disabled,
    editorProps: {
      attributes: {
        class: 'prose max-w-none min-h-[200px] p-4 focus:outline-none',
        'aria-label': placeholder,
        role: 'textbox',
        'aria-multiline': 'true',
      },
    },
    onUpdate: ({ editor }) =>
      onChange?.(sanitizeHtml(editor.getHTML(), { enableTables: true })),
    onContentError: ({ error }) => onError?.(error),
  });
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive('bold') ?? false,
      italic: editor?.isActive('italic') ?? false,
      underline: editor?.isActive('underline') ?? false,
    }),
  });
  useEffect(() => {
    if (editor) onReady?.(editor);
  }, [editor, onReady]);
  useEffect(() => {
    if (editor) {
      const content = sanitizeHtml(value, { enableTables: true });
      if (editor.getHTML() !== content)
        editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [editor, value]);
  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);
  const link = () => {
    if (!editor) return;
    const input = window.prompt(
      'URL liên kết (https://...)',
      editor.getAttributes('link').href as string | undefined,
    );
    if (input === null) return;
    if (!input) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    try {
      const url = new URL(input);
      if (!['http:', 'https:', 'mailto:'].includes(url.protocol))
        throw new Error('URL không hợp lệ');
      editor.chain().focus().setLink({ href: url.href }).run();
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error('URL không hợp lệ'));
    }
  };
  const actions = [
    {
      name: 'In đậm',
      label: 'B',
      active: state?.bold,
      run: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      name: 'In nghiêng',
      label: 'I',
      active: state?.italic,
      run: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      name: 'Gạch chân',
      label: 'U',
      active: state?.underline,
      run: () => editor?.chain().focus().toggleUnderline().run(),
    },
    { name: 'Liên kết', label: '🔗', run: link },
    {
      name: 'Danh sách dấu đầu dòng',
      label: '• ≡',
      run: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      name: 'Danh sách số',
      label: '1. ≡',
      run: () => editor?.chain().focus().toggleOrderedList().run(),
    },
    {
      name: 'Giảm thụt dòng',
      label: '←',
      run: () => editor?.chain().focus().liftListItem('listItem').run(),
    },
    {
      name: 'Tăng thụt dòng',
      label: '→',
      run: () => editor?.chain().focus().sinkListItem('listItem').run(),
    },
    {
      name: 'Trích dẫn',
      label: '❞',
      run: () => editor?.chain().focus().toggleBlockquote().run(),
    },
    {
      name: 'Chèn bảng',
      label: '▦',
      run: () =>
        editor
          ?.chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      name: 'Hoàn tác',
      label: '↶',
      run: () => editor?.chain().focus().undo().run(),
    },
    {
      name: 'Làm lại',
      label: '↷',
      run: () => editor?.chain().focus().redo().run(),
    },
  ];
  return (
    <div className="w-full border border-gray-300 bg-white rounded-lg">
      <div
        role="toolbar"
        aria-label="Định dạng nội dung"
        className="flex flex-wrap items-center gap-1 border-b border-gray-300 bg-gray-50 p-2"
      >
        <select
          aria-label="Kiểu đoạn văn"
          disabled={disabled || !editor}
          className="rounded border p-1"
          defaultValue="p"
          onChange={(event) => {
            const chain = editor?.chain().focus();
            switch (event.target.value) {
              case 'h1':
                chain?.toggleHeading({ level: 1 }).run();
                break;
              case 'h2':
                chain?.toggleHeading({ level: 2 }).run();
                break;
              case 'h3':
                chain?.toggleHeading({ level: 3 }).run();
                break;
              default:
                chain?.setParagraph().run();
            }
          }}
        >
          <option value="p">Đoạn văn</option>
          <option value="h1">Tiêu đề 1</option>
          <option value="h2">Tiêu đề 2</option>
          <option value="h3">Tiêu đề 3</option>
        </select>
        {actions.map((action) => (
          <button
            key={action.name}
            type="button"
            aria-label={action.name}
            title={action.name}
            aria-pressed={action.active}
            disabled={disabled || !editor}
            onClick={action.run}
            className="rounded px-2 py-1 hover:bg-gray-200 disabled:opacity-50"
          >
            {action.label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
      {!editor && (
        <p className="p-4 text-gray-500" role="status">
          Đang tải trình soạn thảo…
        </p>
      )}
    </div>
  );
}

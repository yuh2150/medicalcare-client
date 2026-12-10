import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { RichTextEditorEngine } from '../src/components/ui/RichTextEditorEngine';
import { useDialog } from '../src/hooks/useDialog';
import { csvCell } from '../src/lib/export';
import { AppointmentBookingModal } from '../src/components/doctors/AppointmentBookingModal';

afterEach(cleanup);
describe('P0 MIT rich text editor', () => {
  it('preserves text/table formatting and removes executable HTML on load and external updates', async () => {
    const { rerender } = render(
      <RichTextEditorEngine
        value={
          '<p><strong>Safe</strong><img src=x onerror=alert(1)></p><table><tbody><tr><td><p>Cell</p></td></tr></tbody></table>'
        }
      />,
    );
    const editor = await screen.findByRole('textbox');
    expect(editor.textContent).toContain('Safe');
    expect(editor.querySelector('strong')).not.toBeNull();
    expect(editor.querySelector('td')?.textContent).toBe('Cell');
    expect(editor.innerHTML).not.toMatch(/onerror|<script/);
    rerender(
      <RichTextEditorEngine
        value={'<p>Changed<script>alert(1)</script></p>'}
        disabled
      />,
    );
    await waitFor(() => expect(editor.textContent).toBe('Changed'));
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'In đậm' })
        .disabled,
    ).toBe(true);
  });
});
function Dialog({ onClose }: { onClose: () => void }) {
  const ref = useDialog(true, onClose);
  return (
    <div ref={ref} role="dialog" aria-modal="true" tabIndex={-1}>
      <button>First</button>
      <button>Last</button>
    </div>
  );
}
describe('L01 keyboard dialog', () => {
  it('L02 keeps a failed booking open, displays the error and closes only after success', async () => {
    const onClose = vi.fn(),
      onConfirm = vi.fn().mockRejectedValue(new Error('Slot was booked'));
    const props = {
      isOpen: true,
      onClose,
      onConfirm,
      doctor: { id: 'd1', name: 'Doctor', specialty: 'Specialty' },
      planId: 'p1',
      selectedDate: new Date('2027-01-01T00:00:00Z'),
      selectedTimeSlot: { time: '09:00-10:00', isBooked: false },
    };
    render(<AppointmentBookingModal {...props} />);
    fireEvent.change(screen.getByLabelText(/Họ.*Tên/i), {
      target: { value: 'Patient' },
    });
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), {
      target: { value: '0901234567' },
    });
    fireEvent.submit(screen.getByRole('dialog').querySelector('form')!);
    await screen.findByText('Slot was booked');
    expect(onClose).not.toHaveBeenCalled();
    onConfirm.mockResolvedValue(undefined);
    fireEvent.submit(screen.getByRole('dialog').querySelector('form')!);
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });
  it('traps focus, supports Escape and restores focus/scroll after closing', () => {
    const previous = document.createElement('button');
    document.body.append(previous);
    previous.focus();
    const onClose = vi.fn(),
      view = render(<Dialog onClose={onClose} />);
    const first = screen.getByText('First'),
      last = screen.getByText('Last');
    expect(document.activeElement).toBe(first);
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
    view.unmount();
    expect(document.activeElement).toBe(previous);
    expect(document.body.style.overflow).toBe('');
    previous.remove();
  });
  it('escapes CSV cells and prevents spreadsheet formula injection', () => {
    expect(csvCell('=SUM(A1)')).toBe('"\'=SUM(A1)"');
    expect(csvCell('a,"b"')).toBe('"a,""b"""');
    expect(csvCell('\t+1')).toBe('"\'\t+1"');
  });
});

'use client';
import { useState } from 'react';
import { Bot, X } from 'lucide-react';
import Link from 'next/link';
import { CareAgentPanel } from '@/components/pages/CareAgentPanel';

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  return <aside className="fixed bottom-5 right-5 z-50">
    {open && <div className="mb-3 max-h-[80vh] w-[min(28rem,92vw)] overflow-auto rounded-2xl border bg-white p-4 shadow-xl">
      <button type="button" aria-label="Đóng trợ lý" onClick={() => setOpen(false)} className="float-right p-2"><X size={18} /></button>
      <CareAgentPanel />
      <Link href="/ai-assistant" className="mt-3 block text-blue-700 underline">Chọn bác sĩ và quản lý lịch khám</Link>
    </div>}
    <button type="button" aria-label="Mở trợ lý khám bệnh" aria-expanded={open} onClick={() => setOpen(!open)}
      className="rounded-full bg-blue-700 p-4 text-white shadow-lg"><Bot /></button>
  </aside>;
}

'use client';
import { useState } from 'react';
import { CareAgentPanel } from './CareAgentPanel';
import { KnowledgeAgentPanel } from './KnowledgeAgentPanel';
import { AssistantToolsPanel } from './AssistantToolsPanel';
import { Breadcrumb, Container, Section } from '@/components/ui/Layout';

type AssistantTab = 'care' | 'consultation' | 'tools';

export function AIAssistantPage() {
  const [tab, setTab] = useState<AssistantTab>('care');

  return (
    <Section padding="xl">
      <Container>
        <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Trợ lý AI đa tác nhân', href: '#' }]} />
        <h1 className="my-4 text-3xl font-bold">Trợ lý AI Đa tác nhân MedicalCare</h1>
        <p className="mb-6 text-sm text-gray-600">
          Hệ thống đa tác nhân hỗ trợ Quản lý chăm sóc (Care Management), Tư vấn tri thức y khoa (RAG / Knowledge Graph)
          và Phân tích ảnh da liễu nghiên cứu (Skin22 + Grad-CAM). Kết quả AI không thay thế chẩn đoán bác sĩ.
        </p>

        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Phân hệ Trợ lý AI">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'care'}
            onClick={() => setTab('care')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === 'care' ? 'bg-blue-700 text-white' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            1. Quản lý chăm sóc (Care Agent)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'consultation'}
            onClick={() => setTab('consultation')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === 'consultation' ? 'bg-blue-700 text-white' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            2. Tư vấn RAG/KG &amp; Phân tích ảnh Skin22
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tools'}
            onClick={() => setTab('tools')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === 'tools' ? 'bg-blue-700 text-white' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            3. Công cụ &amp; Hồ sơ sức khỏe
          </button>
        </div>

        <div className="space-y-6">
          {tab === 'care' && <CareAgentPanel />}
          {tab === 'consultation' && <KnowledgeAgentPanel />}
          {tab === 'tools' && <AssistantToolsPanel />}
        </div>
      </Container>
    </Section>
  );
}

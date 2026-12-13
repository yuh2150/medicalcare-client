'use client';
import { RagDemoPanel } from './RagDemoPanel';
import { CareAgentPanel } from './CareAgentPanel';
import { AssistantToolsPanel } from './AssistantToolsPanel';
import { Breadcrumb, Container, Section } from '@/components/ui/Layout';

export function AIAssistantPage() {
  return <>
    <Section padding="xl"><Container>
      <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Trợ lý khám bệnh', href: '#' }]} />
      <h1 className="my-6 text-3xl font-bold">Trợ lý khám bệnh</h1>
      <p className="mb-6">Tìm bác sĩ, quản lý lịch hẹn và xem thông tin sức khỏe đã ghi nhận. Các chức năng chẩn đoán, phân tích ảnh và giọng nói chưa được mở.</p>
      <CareAgentPanel />
      <RagDemoPanel />
      <AssistantToolsPanel />
    </Container></Section>
  </>;
}

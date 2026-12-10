import { ServiceDetailPage } from '@/components/pages';

interface ServiceDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const metadata = {
  title: 'Chi Tiết Dịch Vụ Y Tế - WebMedical',
  description: 'Thông tin chi tiết về dịch vụ chăm sóc sức khỏe chuyên sâu tại WebMedical.',
};

export default async function ServiceDetailRoute({ params }: ServiceDetailPageProps) {
  const { slug } = await params;
  return <ServiceDetailPage slug={slug} />;
}

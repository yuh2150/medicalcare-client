import { NewsDetailPage } from '@/components/pages/NewsPages';
export default async function News({ params }: { params: Promise<{ id: string }> }) {
  return <NewsDetailPage id={(await params).id} />;
}

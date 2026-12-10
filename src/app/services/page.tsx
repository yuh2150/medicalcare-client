import { ServicesPage } from '@/components/pages';

export const metadata = {
  title: 'Dịch Vụ Y Tế Toàn Diện - WebMedical',
  description: 'Khám phá các dịch vụ y tế chất lượng cao tại WebMedical bao gồm khám tổng quát, nhi khoa, tim mạch và cấp cứu 24/7.',
  keywords: 'dịch vụ y tế, khám bệnh, khám tổng quát, nhi khoa, tim mạch, cấp cứu 24/7, phòng khám, bệnh viện',
  openGraph: {
    title: 'Dịch Vụ Y Tế Toàn Diện - WebMedical',
    description: 'Khám phá các dịch vụ y tế chất lượng cao tại WebMedical bao gồm khám tổng quát, nhi khoa, tim mạch và cấp cứu 24/7.',
    type: 'website',
    locale: 'vi_VN',
  },
};

export default function Services() {
  return <ServicesPage />;
}

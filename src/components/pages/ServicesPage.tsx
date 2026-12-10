'use client';

import { Breadcrumb, Container, Section } from '@/components/ui/Layout';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Baby,
  CheckCircle,
  ChevronRight,
  Clock,
  Heart,
  Shield,
  Star,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';

export function ServicesPage() {
  const breadcrumbItems = [
    { label: 'Trang Chủ', href: '/' },
    { label: 'Dịch Vụ', href: '#' },
  ];

  const mainServices = [
    {
      id: 'general-checkup',
      name: 'Khám Tổng Quát',
      tagline: 'Tầm soát sức khỏe toàn diện & chủ động dự phòng',
      description:
        'Gói khám được thiết kế khoa học, giúp tầm soát sớm các vấn đề sức khỏe phổ biến để điều trị kịp thời và hiệu quả nhất.',
      icon: Stethoscope,
      color: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
      features: [
        'Xét nghiệm huyết học và hóa sinh chuyên sâu',
        'Siêu âm tổng quát ổ bụng và chụp X-quang phổi',
        'Tư vấn cá nhân hóa dinh dưỡng & lối sống',
        'Hồ sơ bệnh án điện tử trực tuyến bảo mật',
      ],
    },
    {
      id: 'pediatrics',
      name: 'Nhi Khoa',
      tagline: 'Đồng hành cùng sự phát triển khỏe mạnh của bé',
      description:
        'Chăm sóc y tế toàn diện cho trẻ nhỏ trong không gian thân thiện, giúp các bé cảm thấy thoải mái và an tâm nhất.',
      icon: Baby,
      color: 'from-green-500 to-green-600',
      bgLight: 'bg-green-50',
      textColor: 'text-green-600',
      features: [
        'Điều trị các bệnh lý hô hấp, tiêu hóa nhi khoa',
        'Đánh giá mốc phát triển thể chất và tinh thần',
        'Dịch vụ tiêm chủng vắc-xin trọn gói chuẩn GSP',
        'Bác sĩ tâm lý nhi khoa giàu kinh nghiệm',
      ],
    },
    {
      id: 'cardiology',
      name: 'Tim Mạch',
      tagline: 'Chăm sóc và bảo vệ sức khỏe trái tim bạn',
      description:
        'Khám tầm soát, chẩn đoán sớm và điều trị các bệnh lý tim mạch bằng các trang thiết bị hiện đại không xâm lấn.',
      icon: Heart,
      color: 'from-red-500 to-red-600',
      bgLight: 'bg-red-50',
      textColor: 'text-red-600',
      features: [
        'Siêu âm tim Doppler màu và đo điện tâm đồ ECG',
        'Theo dõi huyết áp liên tục (Holter 24 giờ)',
        'Tầm soát sớm xơ vữa động mạch, mạch vành',
        'Điều trị các chứng cao huyết áp, rối loạn nhịp',
      ],
    },
    {
      id: 'emergency',
      name: 'Cấp Cứu 24/7',
      tagline: 'Phản ứng siêu tốc, tận dụng từng giây cứu sống',
      description:
        'Dịch vụ y tế khẩn cấp hoạt động liên tục 24/7 với xe cứu thương chuyên dụng hiện đại và đội ngũ phản ứng nhanh.',
      icon: AlertTriangle,
      color: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50',
      textColor: 'text-orange-600',
      features: [
        'Xe cấp cứu trang bị đầy đủ máy thở, máy sốc tim',
        'Túc trực liên tục mọi khung giờ ngày lễ, Tết',
        'Hệ thống phân loại bệnh cấp cứu chuẩn JCI',
        'Liên kết trực tiếp phòng mổ, can thiệp mạch',
      ],
    },
  ];

  const highlights = [
    {
      icon: Shield,
      title: 'Chất Lượng Quốc Tế',
      description:
        'Áp dụng các tiêu chuẩn y khoa khắt khe đảm bảo an toàn tối đa cho bệnh nhân.',
    },
    {
      icon: Clock,
      title: 'Tiết Kiệm Thời Gian',
      description:
        'Hệ thống đặt lịch trực tuyến giảm thiểu thời gian chờ đợi tại phòng khám.',
    },
    {
      icon: Award,
      title: 'Đội Ngũ Chuyên Gia',
      description:
        'Các bác sĩ đều có trên 10 năm kinh nghiệm công tác tại bệnh viện lớn.',
    },
    {
      icon: Star,
      title: 'Trải Nghiệm Premium',
      description:
        'Không gian phòng khám hiện đại cùng dịch vụ chăm sóc khách hàng tận tâm.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Page Header */}
      <Section
        background="white"
        padding="md"
        className="border-b border-gray-100"
      >
        <Container>
          <Breadcrumb items={breadcrumbItems} className="mb-4" />
          <div className="max-w-3xl">
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">
              Dịch Vụ Y Tế Của Chúng Tôi
            </h1>
            <p className="text-xl text-gray-500 leading-relaxed">
              MedicalCare tự hào cung cấp các giải pháp chăm sóc sức khỏe toàn
              diện cho bạn và gia đình. Từ kiểm tra định kỳ đến chăm sóc chuyên
              sâu hay phản ứng khẩn cấp.
            </p>
          </div>
        </Container>
      </Section>

      {/* Main Services List */}
      <Section padding="xl">
        <Container>
          <div className="space-y-16">
            {mainServices.map((service) => (
              <div
                key={service.id}
                className={`bg-white rounded-3xl p-8 lg:p-12 shadow-xl hover:shadow-2xl border border-gray-100 transition-all duration-300 flex flex-col lg:flex-row gap-8 lg:gap-12 items-stretch`}
              >
                {/* Visual Representation & Icon */}
                <div className="lg:w-1/3 flex flex-col justify-between p-8 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100/50 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
                  <div>
                    <div
                      className={`w-16 h-16 bg-gradient-to-br ${service.color} rounded-2xl flex items-center justify-center text-white mb-6 shadow-md shadow-blue-500/10`}
                    >
                      <service.icon className="w-8 h-8" />
                    </div>
                    <span className="text-sm font-semibold tracking-wider text-blue-600 uppercase">
                      Dịch vụ chính
                    </span>
                    <h2 className="text-2xl lg:text-3xl font-extrabold text-gray-950 mt-2">
                      {service.name}
                    </h2>
                  </div>
                  <div className="mt-8">
                    <p className="text-sm text-gray-400 italic">
                      Mã dịch vụ: MC-{service.id.toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col justify-between py-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">
                      {service.tagline}
                    </h3>
                    <p className="text-gray-600 leading-relaxed mb-8">
                      {service.description}
                    </p>

                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
                      Danh mục chuyên môn chính:
                    </h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      {service.features.map((feature, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                          <span className="text-gray-600 text-sm leading-relaxed">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                      <span className="text-xs font-semibold text-gray-500">
                        Đang hoạt động bình thường
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Link
                        href={`/services/${service.id}`}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all text-center flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20"
                      >
                        Tìm Hiểu Chi Tiết
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href="/appointments/book"
                        className="px-6 py-3 border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl font-semibold transition-all text-center"
                      >
                        Đặt Hẹn Ngay
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Why Choose Us */}
      <Section padding="xl" background="gray">
        <Container>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-sm font-extrabold text-blue-600 tracking-wider uppercase bg-blue-100/50 px-4 py-1.5 rounded-full">
              Thế Mạnh Của Chúng Tôi
            </span>
            <h2 className="text-3xl font-extrabold text-gray-900 mt-4 tracking-tight sm:text-4xl">
              Vì Sao Chọn Dịch Vụ Tại WebMedical?
            </h2>
            <p className="text-lg text-gray-500 mt-4 leading-relaxed">
              Chúng tôi không chỉ khám bệnh, chúng tôi mang tới trải nghiệm chăm
              sóc y tế toàn diện, chuyên nghiệp và đồng hành suốt đời cùng sức
              khỏe của bạn.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {highlights.map((highlight, index) => (
              <div
                key={index}
                className="bg-white rounded-3xl p-8 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                    <highlight.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">
                    {highlight.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {highlight.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Bottom CTA */}
      <Section
        padding="xl"
        background="blue"
        className="relative overflow-hidden"
      >
        {/* Background shapes */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-20 -mt-20"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -mr-20 -mb-20"></div>

        <Container className="relative z-10">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 md:p-16 text-center text-white shadow-2xl">
            <h2 className="text-3xl font-extrabold md:text-4xl mb-4 tracking-tight">
              Sẵn Sàng Chăm Sóc Sức Khỏe Của Bạn?
            </h2>
            <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto mb-10 leading-relaxed">
              Hãy liên hệ với chúng tôi hôm nay hoặc lên lịch khám trực tuyến
              chỉ trong vài phút. Đội ngũ bác sĩ của chúng tôi luôn sẵn sàng hỗ
              trợ.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/appointments/book"
                className="bg-white text-blue-700 px-8 py-4 rounded-2xl font-bold hover:bg-gray-50 hover:scale-105 transition-all text-center inline-flex items-center justify-center gap-2 shadow-lg shadow-black/10"
              >
                Đặt Lịch Khám Ngay
                <ChevronRight className="w-5 h-5" />
              </Link>
              <Link
                href="/contact"
                className="border-2 border-white/80 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white/10 transition-all text-center"
              >
                Liên Hệ Tư Vấn
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}

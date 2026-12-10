'use client';

import { Breadcrumb, Container, Section } from '@/components/ui/Layout';
import {
  AlertTriangle,
  ArrowLeft,
  Baby,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Heart,
  HelpCircle,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

// Define service details structure
interface ServiceData {
  name: string;
  tagline: string;
  description: string;
  fullDescription: string;
  icon: React.ElementType;
  color: string;
  bgLight: string;
  textColor: string;
  features: string[];
  process: { step: string; title: string; desc: string }[];
  benefits: string[];
  faqs: { q: string; a: string }[];
}

export function ServiceDetailPage({ slug }: { slug: string }) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const servicesData: Record<string, ServiceData> = {
    'general-checkup': {
      name: 'Khám Sức Khỏe Tổng Quát',
      tagline: 'Tầm soát sức khỏe toàn diện và chủ động dự phòng bệnh lý',
      description:
        'Gói khám định kỳ được thiết kế khoa học, tối ưu chi phí nhằm giúp phát hiện sớm các nguy cơ bệnh lý tiềm ẩn ngay từ giai đoạn đầu.',
      fullDescription:
        'Khám sức khỏe tổng quát là chìa khóa vàng giúp bạn nắm bắt tình trạng sức khỏe hiện tại của bản thân. Tại WebMedical, chúng tôi cung cấp gói khám tổng quát từ cơ bản đến nâng cao được thiết kế bởi các chuyên gia y tế đầu ngành. Quy trình thực hiện nhanh chóng, không đau đớn và mang lại kết quả chẩn đoán chính xác nhất thông qua sự hỗ trợ của các trang thiết bị y tế hiện đại.',
      icon: Stethoscope,
      color: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
      features: [
        'Đo các chỉ số sinh hiệu cơ bản: huyết áp, nhịp tim, chỉ số khối cơ thể (BMI).',
        'Xét nghiệm huyết học toàn bộ và sinh hóa máu: kiểm tra đường huyết, mỡ máu (Cholesterol), axit uric.',
        'Đánh giá chức năng cơ quan quan trọng: tầm soát chức năng gan (AST, ALT), thận (Ure, Creatinin).',
        'Chẩn đoán hình ảnh hiện đại: chụp X-quang phổi thẳng kỹ thuật số và siêu âm ổ bụng tổng quát.',
        'Tổng phân tích nước tiểu nhằm phát hiện sớm các bệnh lý về đường tiết niệu và thận.',
        'Tư vấn trực tiếp 1-1 với bác sĩ nội tổng quát về kết quả khám, chế độ ăn uống và tập luyện.',
      ],
      process: [
        {
          step: '01',
          title: 'Đăng ký & Hồ sơ',
          desc: 'Tiếp nhận thông tin bệnh nhân và thiết lập mã hồ sơ y tế số.',
        },
        {
          step: '02',
          title: 'Lấy mẫu xét nghiệm',
          desc: 'Thực hiện lấy mẫu máu và nước tiểu nhẹ nhàng, nhanh chóng.',
        },
        {
          step: '03',
          title: 'Chẩn đoán hình ảnh',
          desc: 'Tiến hành siêu âm và chụp X-quang với công nghệ giảm thiểu bức xạ.',
        },
        {
          step: '04',
          title: 'Tư vấn bác sĩ',
          desc: 'Bác sĩ chuyên khoa giải thích cặn kẽ kết quả và đưa ra phác đồ chăm sóc dự phòng.',
        },
      ],
      benefits: [
        'Phát hiện sớm các bệnh lý nguy hiểm nhưng âm thầm như tiểu đường, mỡ máu cao, tăng huyết áp.',
        'Nhận phác đồ tư vấn dinh dưỡng và vận động cá nhân hóa phù hợp với thể trạng cá nhân.',
        'Hồ sơ sức khỏe được số hóa và đồng bộ trên hệ thống trực tuyến giúp dễ dàng theo dõi theo thời gian.',
      ],
      faqs: [
        {
          q: 'Tôi cần chuẩn bị những gì trước khi đi khám tổng quát?',
          a: 'Bạn cần nhịn ăn hoàn toàn ít nhất 8 - 10 tiếng trước khi lấy mẫu máu (chỉ được uống nước lọc). Hãy mặc trang phục rộng rãi và chuẩn bị sẵn các đơn thuốc hoặc kết quả khám cũ gần nhất nếu có.',
        },
        {
          q: 'Thời gian thực hiện gói khám tổng quát kéo dài bao lâu?',
          a: 'Thông thường quy trình khám lâm sàng và thực hiện xét nghiệm mất khoảng 2 - 3 tiếng. Kết quả xét nghiệm máu chuyên sâu sẽ có đầy đủ sau 4 - 6 tiếng kể từ lúc lấy mẫu.',
        },
        {
          q: 'Bao lâu thì nên đi khám tổng quát một lần?',
          a: 'Các chuyên gia y tế khuyến cáo người trưởng thành khỏe mạnh nên khám định kỳ 1 năm/lần. Đối với người có bệnh nền hoặc trên 50 tuổi, tần suất khám có thể tăng lên 6 tháng/lần.',
        },
      ],
    },
    pediatrics: {
      name: 'Chăm Sóc Sức Khỏe Nhi Khoa',
      tagline: 'Yêu thương và đồng hành cùng sự phát triển khỏe mạnh của trẻ',
      description:
        'Dịch vụ chăm sóc y tế toàn diện từ sơ sinh đến vị thành niên, được thực hiện bởi đội ngũ bác sĩ nhi tận tâm và yêu trẻ.',
      fullDescription:
        'Khoa Nhi tại WebMedical không chỉ là nơi chữa bệnh, mà còn là người bạn đồng hành của ba mẹ trong suốt quá trình khôn lớn của con. Chúng tôi xây dựng một môi trường khám chữa bệnh tràn ngập màu sắc, không gian vui chơi sinh động giúp các bé vượt qua nỗi sợ hãi khi gặp bác sĩ. Mọi phác đồ điều trị đều ưu tiên hạn chế tối đa việc sử dụng kháng sinh không cần thiết.',
      icon: Baby,
      color: 'from-green-500 to-green-600',
      bgLight: 'bg-green-50',
      textColor: 'text-green-600',
      features: [
        'Khám lâm sàng và điều trị các bệnh lý nhi khoa phổ biến: viêm hô hấp, rối loạn tiêu hóa, dị ứng da.',
        'Theo dõi, đánh giá định kỳ các mốc phát triển thể chất (chiều cao, cân nặng) và phát triển vận động.',
        'Tư vấn dinh dưỡng chuyên sâu cho trẻ lười ăn, suy dinh dưỡng, còi xương hoặc béo phì.',
        'Dịch vụ tiêm chủng vắc-xin trọn gói và riêng lẻ với nguồn vắc-xin chất lượng cao nhập khẩu.',
        'Sàng lọc sơ sinh và phát hiện sớm các dị tật bẩm sinh hoặc bất thường về hệ cơ xương khớp.',
      ],
      process: [
        {
          step: '01',
          title: 'Đón tiếp & Đo chỉ số',
          desc: 'Đo chiều cao, cân nặng và thân nhiệt của trẻ tại khu vực sảnh mở.',
        },
        {
          step: '02',
          title: 'Khám cùng bác sĩ',
          desc: 'Khám lâm sàng thân thiện kết hợp trò chơi giúp trẻ không sợ hãi.',
        },
        {
          step: '03',
          title: 'Xét nghiệm (nếu cần)',
          desc: 'Thực hiện lấy mẫu xét nghiệm cực kỳ nhẹ nhàng với kỹ thuật chuyên biệt.',
        },
        {
          step: '04',
          title: 'Hướng dẫn chăm sóc',
          desc: 'Kê đơn an toàn và hướng dẫn ba mẹ cách theo dõi sức khỏe trẻ tại nhà.',
        },
      ],
      benefits: [
        'Không gian phòng khám sinh động cùng khu vui chơi giúp giảm bớt căng thẳng tâm lý cho trẻ.',
        'Cam kết phác đồ điều trị an toàn, hạn chế tối đa lạm dụng kháng sinh.',
        'Lịch tiêm chủng được nhắc hẹn tự động qua hệ thống tin nhắn thông minh.',
      ],
      faqs: [
        {
          q: 'Quy trình tiêm chủng tại WebMedical diễn ra như thế nào?',
          a: 'Bé sẽ được bác sĩ khám sàng lọc miễn phí trước khi tiêm để đảm bảo đủ điều kiện sức khỏe. Sau khi tiêm vắc-xin, bé cần ở lại phòng theo dõi 30 phút để nhân viên y tế giám sát các phản ứng sau tiêm.',
        },
        {
          q: 'Khi nào cần đưa trẻ đi khám nhi ngay lập tức?',
          a: 'Hãy đưa bé đến gặp bác sĩ ngay nếu bé có các dấu hiệu: sốt cao liên tục không hạ, khó thở, co giật, nôn mửa mọi thứ, li bì khó đánh thức hoặc bỏ bú/bỏ ăn kéo dài.',
        },
      ],
    },
    cardiology: {
      name: 'Chuyên Khoa Tim Mạch',
      tagline: 'Lắng nghe nhịp đập và bảo vệ bền vững sức khỏe trái tim',
      description:
        'Chẩn đoán sớm nguy cơ đột quỵ, điều trị hiệu quả các bệnh lý tim mạch và quản lý huyết áp chuyên sâu.',
      fullDescription:
        'Bệnh lý tim mạch là nguyên nhân gây tử vong hàng đầu hiện nay. Chuyên khoa Tim mạch của WebMedical tự hào sở hữu các công nghệ chẩn đoán hình ảnh tiên tiến không xâm lấn, giúp kiểm tra tỉ mỉ hoạt động của hệ tuần hoàn, phát hiện sớm các mảng bám động mạch và phòng ngừa đột quỵ hiệu quả trước khi biến cố xảy ra.',
      icon: Heart,
      color: 'from-red-500 to-red-600',
      bgLight: 'bg-red-50',
      textColor: 'text-red-600',
      features: [
        'Siêu âm tim Doppler màu thế hệ mới: đánh giá cấu trúc tim, van tim và lưu lượng máu cơ tim.',
        'Đo điện tâm đồ (ECG) 12 đầu dò giúp phát hiện rối loạn nhịp tim và thiếu máu cục bộ.',
        'Đo huyết áp liên tục 24h (Holter huyết áp) xác định chính xác cao huyết áp ẩn giấu.',
        'Tầm soát sớm xơ vữa động mạch cảnh và bệnh lý động mạch ngoại biên.',
        'Tư vấn chế độ dinh dưỡng giảm muối, lối sống bảo vệ tim mạch cho bệnh nhân cao huyết áp.',
      ],
      process: [
        {
          step: '01',
          title: 'Khám lâm sàng',
          desc: 'Bác sĩ nghe tim phổi, đo huyết áp hai tay và hỏi tiền sử gia đình.',
        },
        {
          step: '02',
          title: 'Thăm dò cận lâm sàng',
          desc: 'Tiến hành đo điện tâm đồ và siêu âm tim Doppler chi tiết.',
        },
        {
          step: '03',
          title: 'Xét nghiệm lipid máu',
          desc: 'Phân tích các chỉ số cholesterol, triglyceride trong máu.',
        },
        {
          step: '04',
          title: 'Tư vấn phác đồ',
          desc: 'Thiết lập phác đồ điều trị nội khoa hoặc hướng dẫn lối sống phù hợp.',
        },
      ],
      benefits: [
        'Giảm thiểu tối đa nguy cơ đột quỵ và nhồi máu cơ tim nhờ tầm soát sớm.',
        'Tiếp cận các phương pháp điều trị tim mạch nội khoa tiên tiến nhất hiện nay.',
        'Được theo dõi định kỳ bởi các bác sĩ chuyên khoa tim mạch giàu kinh nghiệm.',
      ],
      faqs: [
        {
          q: 'Những dấu hiệu nào cảnh báo tôi đang gặp vấn đề về tim mạch?',
          a: 'Các dấu hiệu điển hình bao gồm: đau tức ngực (đặc biệt khi gắng sức), khó thở khi nằm hoặc khi hoạt động nhẹ, hồi hộp đánh trống ngực, thường xuyên chóng mặt hoặc sưng phù ở chân.',
        },
        {
          q: 'Siêu âm tim có đau không và có gây hại gì không?',
          a: 'Siêu âm tim hoàn toàn không đau và rất an toàn. Phương pháp này sử dụng sóng siêu âm (không có tia bức xạ X-quang) nên không gây ra bất kỳ tác dụng phụ nào đối với cơ thể.',
        },
      ],
    },
    emergency: {
      name: 'Dịch Vụ Cấp Cứu 24/7',
      tagline:
        'Phản ứng nhanh chóng, cứu chữa kịp thời trong mọi tình huống khẩn cấp',
      description:
        'Hỗ trợ y tế khẩn cấp mọi lúc mọi nơi. Đội ngũ y bác sĩ sẵn sàng phản ứng nhanh để bảo vệ sự sống bệnh nhân.',
      fullDescription:
        'Tại WebMedical, chúng tôi hiểu rằng trong tình huống cấp cứu, mỗi giây trôi qua đều là sự sống của bệnh nhân. Dịch vụ cấp cứu 24/7 được vận hành bởi đội ngũ bác sĩ, điều dưỡng được đào tạo chuyên sâu về hồi sức cấp cứu ngoại viện. Đội xe cấp cứu chuyên dụng luôn sẵn sàng xuất phát ngay khi nhận được cuộc gọi khẩn cấp từ bạn.',
      icon: AlertTriangle,
      color: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50',
      textColor: 'text-orange-600',
      features: [
        'Xe cấp cứu tiêu chuẩn quốc tế trang bị đầy đủ máy thở di động, máy sốc tim và bình oxy lớn.',
        'Đường dây nóng cấp cứu phục vụ liên tục 24/24 kể cả các ngày nghỉ lễ, Tết.',
        'Quy trình tiếp nhận và phân loại bệnh nhân cấp cứu (Triage) cực nhanh tại sảnh.',
        'Đội ngũ nhân viên y tế hồi sức cấp cứu túc trực luân phiên liên tục tại bệnh viện.',
        'Phối hợp đa chuyên khoa ngay lập tức đối với các ca đột quỵ, chấn thương nghiêm trọng.',
      ],
      process: [
        {
          step: '01',
          title: 'Tiếp nhận cuộc gọi',
          desc: 'Ghi nhận thông tin địa chỉ và tình trạng bệnh nhân qua hotline cấp cứu.',
        },
        {
          step: '02',
          title: 'Xuất phát khẩn cấp',
          desc: 'Xe cứu thương cùng kíp y bác sĩ xuất phát trong vòng 3-5 phút.',
        },
        {
          step: '03',
          title: 'Sơ cứu ngoại viện',
          desc: 'Thực hiện các biện pháp duy trì sự sống ngay tại hiện trường và trên xe.',
        },
        {
          step: '04',
          title: 'Cấp cứu tại viện',
          desc: 'Đưa thẳng bệnh nhân vào phòng hồi sức khẩn cấp để xử lý chuyên sâu.',
        },
      ],
      benefits: [
        'Thời gian tiếp cận bệnh nhân được tối ưu hóa ở mức nhanh nhất có thể.',
        'Thiết bị y tế trên xe cấp cứu đồng bộ như một phòng cấp cứu thu nhỏ di động.',
        'Quy trình phối hợp khép kín từ lúc đón bệnh đến phòng can thiệp hoặc phòng mổ.',
      ],
      faqs: [
        {
          q: 'Làm thế nào để gọi xe cấp cứu nhanh nhất?',
          a: 'Hãy gọi trực tiếp tới số hotline cấp cứu hiển thị trên website: +84 (028) 123-4567. Cung cấp rõ ràng địa chỉ, số điện thoại liên hệ và mô tả ngắn gọn tình trạng của bệnh nhân.',
        },
        {
          q: 'Chi phí dịch vụ xe cấp cứu được tính như thế nào?',
          a: 'Chi phí xe cấp cứu sẽ được tính dựa trên khoảng cách di chuyển thực tế (số km) từ bệnh viện đến vị trí của bệnh nhân và các dịch vụ hồi sức y tế được thực hiện trong quá trình vận chuyển.',
        },
      ],
    },
  };

  const service = servicesData[slug];

  if (!service) {
    // If dynamic slug doesn't exist, we render a fallback layout or return notFound()
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-24">
        <Container className="text-center max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Không Tìm Thấy Dịch Vụ
          </h1>
          <p className="text-gray-600 mb-8">
            Dịch vụ y tế bạn đang tìm kiếm không tồn tại hoặc đã được thay đổi
            đường dẫn.
          </p>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay Lại Danh Sách Dịch Vụ
          </Link>
        </Container>
      </div>
    );
  }

  const breadcrumbItems = [
    { label: 'Trang Chủ', href: '/' },
    { label: 'Dịch Vụ', href: '/services' },
    { label: service.name, href: '#' },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Hero Header Section */}
      <Section className="bg-white border-b border-gray-100" padding="md">
        <Container>
          <Breadcrumb items={breadcrumbItems} className="mb-6" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`w-12 h-12 ${service.bgLight} rounded-xl flex items-center justify-center ${service.textColor}`}
                >
                  <service.icon className="w-6 h-6" />
                </div>
                <span className="text-sm font-extrabold text-blue-600 uppercase tracking-wider">
                  Chi Tiết Dịch Vụ
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-gray-950 sm:text-4xl lg:text-5xl tracking-tight mb-4">
                {service.name}
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed font-medium">
                {service.tagline}
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row gap-3">
              <Link
                href="/appointments/book"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                Đặt Lịch Khám Ngay
              </Link>
            </div>
          </div>
        </Container>
      </Section>

      {/* Main Content Layout */}
      <Section padding="lg">
        <Container>
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            {/* Left Content Column (2/3 width) */}
            <div className="lg:col-span-2 space-y-8">
              {/* Detailed Introduction */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-950 mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-blue-600" />
                  Tổng Quan Dịch Vụ
                </h2>
                <p className="text-gray-600 leading-relaxed text-base">
                  {service.fullDescription}
                </p>
              </div>

              {/* Special Features */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-950 mb-6">
                  Chi Tiết Gói Khám & Hạng Mục Chuyên Môn
                </h2>
                <div className="space-y-4">
                  {service.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3.5 p-4 rounded-2xl bg-gray-50 border border-gray-100"
                    >
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                      <span className="text-gray-700 text-sm leading-relaxed font-medium">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step by Step Process */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-950 mb-6">
                  Quy Trình Các Bước Thực Hiện
                </h2>
                <div className="relative border-l-2 border-blue-100 ml-4 pl-6 space-y-8 my-4">
                  {service.process.map((step, idx) => (
                    <div key={idx} className="relative">
                      {/* Process Number Dot */}
                      <span className="absolute -left-[35px] top-0 w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-md">
                        {idx + 1}
                      </span>
                      <h3 className="font-bold text-gray-900 text-base mb-1">
                        {step.title}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Benefits */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-950 mb-4">
                  Lợi Ích Thực Tế Cho Bệnh Nhân
                </h2>
                <ul className="space-y-3">
                  {service.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-2"></span>
                      <span className="text-gray-600 text-sm leading-relaxed">
                        {benefit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive FAQs Accordion */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-950 mb-6 flex items-center gap-2">
                  <HelpCircle className="w-6 h-6 text-blue-600" />
                  Câu Hỏi Thường Gặp
                </h2>

                <div className="space-y-4">
                  {service.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={idx}
                        className={`border rounded-2xl transition-all duration-200 overflow-hidden ${
                          isOpen
                            ? 'border-blue-200 bg-blue-50/20'
                            : 'border-gray-100 bg-white hover:border-gray-200'
                        }`}
                      >
                        <button
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between p-5 text-left font-bold text-gray-900 text-sm sm:text-base gap-4"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`w-5 h-5 shrink-0 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-500' : ''}`}
                          />
                        </button>

                        {isOpen && (
                          <div className="px-5 pb-5 pt-1 text-gray-600 text-sm sm:text-base leading-relaxed border-t border-blue-50/50">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Sidebar Column (1/3 width) */}
            <div className="space-y-6">
              {/* Emergency / General Contact Info Widget */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
                <h3 className="text-lg font-extrabold text-gray-950 pb-3 border-b border-gray-100">
                  Thông Tin Liên Hệ
                </h3>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">
                        Hotline Đặt Hẹn
                      </h4>
                      <p className="text-sm text-blue-600 font-bold mt-0.5">
                        1900 123 456
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">
                        Giờ Làm Việc
                      </h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Thứ 2 - Thứ 6: 08:00 - 17:00
                      </p>
                      <p className="text-xs text-gray-500">
                        Thứ 7 - Chủ Nhật: 08:00 - 12:00
                      </p>
                      {slug === 'emergency' && (
                        <p className="text-xs text-red-600 font-bold mt-1 bg-red-50 px-2 py-0.5 rounded-md inline-block">
                          Cấp cứu hoạt động 24/7
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">
                        Vị Trí Phòng Khám
                      </h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        123 Đường Trung Tâm Y Tế, Quận 1, TP. HCM
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Other Services Navigation Widget */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                <h3 className="text-lg font-extrabold text-gray-950 pb-3 border-b border-gray-100">
                  Các Dịch Vụ Khác
                </h3>

                <div className="space-y-2">
                  {[
                    { id: 'general-checkup', name: 'Khám Tổng Quát' },
                    { id: 'pediatrics', name: 'Nhi Khoa' },
                    { id: 'cardiology', name: 'Tim Mạch' },
                    { id: 'emergency', name: 'Cấp Cứu 24/7' },
                  ]
                    .filter((s) => s.id !== slug)
                    .map((otherService) => (
                      <Link
                        key={otherService.id}
                        href={`/services/${otherService.id}`}
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all font-semibold text-gray-700 text-sm"
                      >
                        {otherService.name}
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </Link>
                    ))}
                </div>
              </div>

              {/* AI Health Assistant Box */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl -mr-4 -mt-4"></div>
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-blue-200" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">
                    Hỏi Trợ Lý AI Y Tế
                  </h3>
                  <p className="text-xs text-blue-100 leading-relaxed mt-1.5">
                    Bạn có câu hỏi nhanh về các triệu chứng hoặc dịch vụ? Trò
                    chuyện với Trợ lý AI thông minh để nhận câu trả lời ngay lập
                    tức.
                  </p>
                </div>
                <Link
                  href="/ai-assistant"
                  className="block w-full bg-white text-blue-700 hover:bg-blue-50 text-center py-3 rounded-xl font-bold text-xs transition-all shadow-md"
                >
                  Trò Chuyện Ngay (Miễn Phí)
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}

'use client';

import { getId } from '@/lib/utils';
import { Specialty } from '@/types/specialist';
import {
  Activity,
  Baby,
  Bone,
  Brain,
  Calendar,
  ChevronRight,
  Ear,
  Eye,
  Heart,
  Ribbon,
  Shield,
  Siren,
  Smile,
  Sparkles,
  Stethoscope,
  Users,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { HTMLContent } from '../ui';

interface SpecialistCardProps {
  specialist: Specialty;
  viewMode?: 'grid' | 'list';
}

// Helper to resolve specialty styling and icons
const getSpecialtyStyle = (name: string) => {
  const key = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9]/g, '-') // Replace special chars with -
    .replace(/-+/g, '-') // Replace multiple - with single -
    .replace(/^-|-$/g, ''); // Remove leading/trailing -

  const styles: Record<string, { icon: React.ElementType; gradient: string }> =
    {
      'tim-mach': { icon: Heart, gradient: 'from-rose-500 to-pink-600' },
      'nhi-khoa': { icon: Baby, gradient: 'from-amber-400 to-orange-500' },
      'san-phu-khoa': { icon: Heart, gradient: 'from-pink-400 to-purple-500' },
      'than-kinh': { icon: Brain, gradient: 'from-indigo-500 to-purple-600' },
      mat: { icon: Eye, gradient: 'from-teal-400 to-emerald-500' },
      'rang-ham-mat': { icon: Smile, gradient: 'from-sky-400 to-blue-500' },
      'da-lieu': { icon: Shield, gradient: 'from-fuchsia-400 to-pink-500' },
      'xuong-khop': { icon: Bone, gradient: 'from-lime-500 to-green-600' },
      'tieu-hoa': { icon: Activity, gradient: 'from-orange-400 to-amber-500' },
      'tai-mui-hong': { icon: Ear, gradient: 'from-cyan-400 to-blue-500' },
      'ung-buou': { icon: Ribbon, gradient: 'from-red-400 to-rose-500' },
      'noi-tiet': { icon: Zap, gradient: 'from-yellow-400 to-amber-500' },
      'tham-my': { icon: Sparkles, gradient: 'from-fuchsia-500 to-violet-600' },
      'cap-cuu': { icon: Siren, gradient: 'from-red-600 to-rose-700' },
    };

  return (
    styles[key] || { icon: Stethoscope, gradient: 'from-blue-500 to-sky-600' }
  );
};

export function SpecialistCard({
  specialist,
  viewMode = 'grid',
}: SpecialistCardProps) {
  const style = getSpecialtyStyle(specialist.name);
  const IconComponent = style.icon;

  if (viewMode === 'list') {
    return (
      <Link href={`/specialists/${getId(specialist)}`}>
        <div className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 p-6 m-6">
          <div className="flex items-center gap-6">
            {/* Icon/Image */}
            <div className="shrink-0">
              {specialist.image || specialist.thumbnail ? (
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-blue-50 p-2">
                  <Image
                    src={specialist.image || specialist.thumbnail || ''}
                    alt={specialist.name}
                    width={64}
                    height={64}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ) : (
                <div
                  className={`w-16 h-16 bg-gradient-to-br ${style.gradient} rounded-2xl flex items-center justify-center text-white relative group-hover:scale-105 transition-transform duration-300 overflow-hidden`}
                >
                  <IconComponent className="w-8 h-8 text-white drop-shadow-md" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                {specialist.name}
              </h3>
              {specialist.description && (
                <div className="text-gray-600 text-sm leading-relaxed mb-3 line-clamp-2">
                  <HTMLContent
                    content={specialist.description}
                    maxLength={150}
                    showReadMore={false}
                    enableLinks={false}
                    enableTables={false}
                    className="text-sm"
                  />
                </div>
              )}
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>Nhiều bác sĩ</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Đặt lịch dễ dàng</span>
                </div>
              </div>
            </div>

            {/* Arrow */}
            <div className="shrink-0">
              <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-300" />
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/specialists/${getId(specialist)}`}>
      <div className="group bg-white rounded-3xl shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-200 overflow-hidden transform hover:-translate-y-2 h-full flex flex-col justify-between">
        {/* Image/Icon Header */}
        <div className="relative h-48 bg-linear-to-br from-blue-50 to-blue-100 flex items-center justify-center shrink-0">
          {specialist.image || specialist.thumbnail ? (
            <div className="absolute inset-0 p-6">
              <Image
                src={specialist.image || specialist.thumbnail || ''}
                alt={specialist.name}
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${style.gradient} flex items-center justify-center relative`}
            >
              <div className="absolute inset-0 bg-white/5 mix-blend-overlay"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15),transparent_70%)]"></div>
              <IconComponent className="w-16 h-16 text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.15)] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300" />
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-1 justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-3 line-clamp-1">
              {specialist.name}
            </h3>

            {specialist.description && (
              <div className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
                <HTMLContent
                  content={specialist.description}
                  maxLength={150}
                  showReadMore={false}
                  enableLinks={false}
                  enableTables={false}
                  className="text-sm"
                />
              </div>
            )}
          </div>

          <div>
            {/* Stats */}
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>Nhiều bác sĩ</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Có sẵn</span>
              </div>
            </div>

            {/* CTA */}
            <div className="flex items-center justify-between">
              <span className="text-blue-600 font-medium group-hover:text-blue-700">
                Xem Chi Tiết
              </span>
              <ChevronRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform duration-300" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

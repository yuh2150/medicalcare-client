import { HTMLContent } from '@/components/ui';
import { getId } from '@/lib/utils';
import type { Specialist } from '@/types';
import {
  Activity,
  Baby,
  Bone,
  Brain,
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
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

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

export function SpecialistCard({ specialist }: { specialist: Specialist }) {
  const style = getSpecialtyStyle(specialist.name);
  const IconComponent = style.icon;

  return (
    <Link href={`/specialists/${specialist.slug || getId(specialist)}`}>
      <div className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2.5 cursor-pointer border border-gray-100 overflow-hidden h-full flex flex-col">
        <div className="relative h-36 bg-linear-to-br from-blue-50 to-blue-100 flex items-center justify-center shrink-0">
          {specialist.thumbnail || specialist.image ? (
            <div className="absolute inset-0 p-5">
              <Image
                src={specialist.thumbnail || specialist.image || ''}
                alt={specialist.name}
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/images/placeholder-specialist.png';
                }}
              />
            </div>
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${style.gradient} flex items-center justify-center relative`}
            >
              <div className="absolute inset-0 bg-white/5 mix-blend-overlay"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15),transparent_70%)]"></div>
              <IconComponent className="w-12 h-12 text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.15)] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300" />
            </div>
          )}
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
        <div className="p-5 flex flex-col flex-1 justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
              {specialist.name}
            </h3>
            <div className="text-gray-600 leading-relaxed mb-3">
              <HTMLContent
                content={specialist.shortDesc || specialist.description || ''}
                maxLength={100}
                className="text-xs line-clamp-3 text-gray-500"
              />
            </div>
          </div>
          <div className="flex items-center text-blue-600 text-sm font-semibold group-hover:gap-2 transition-all mt-auto pt-2 border-t border-gray-50">
            Xem Chi Tiết
            <ChevronRight className="w-4 h-4 ml-1 group-hover:ml-0 transition-all" />
          </div>
        </div>
      </div>
    </Link>
  );
}

'use client';
import { specialistApi } from '@/services';
import { collectPages } from '@/services/collect-pages';
import { useQuery } from '@tanstack/react-query';

import { Button, Input } from '@/components/ui';
import {
  Award,
  Calendar,
  ChevronDown,
  Filter,
  Grid3X3,
  List,
  MapPin,
  Search,
  Star,
} from 'lucide-react';
import { useState } from 'react';

interface DoctorFiltersProps {
  onSearch: (query: string) => void;
  onFilterChange: (
    filters: Record<string, string | boolean | number | undefined>,
  ) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
}

export function DoctorFilters({
  onSearch,
  onFilterChange,
  viewMode,
  onViewModeChange,
}: DoctorFiltersProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const specialtyQuery = useQuery({
    queryKey: ['filter-specialties'],
    queryFn: () =>
      collectPages((page) =>
        specialistApi.getSpecialists({ page, limit: 100 }),
      ),
  });
  const specialties = (specialtyQuery.data ?? []).map((item) => item.name);
  const locations = [
    'Hà Nội',
    'TP. Hồ Chí Minh',
    'Đà Nẵng',
    'Cần Thơ',
    'Hải Phòng',
    'Nha Trang',
    'Huế',
  ];

  return (
    <div className="doctor-filters bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
      {/* Main search bar */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col lg:flex-row gap-4 items-center w-full"
      >
        <div className="flex-1 w-full">
          <Input
            type="text"
            placeholder="Tìm kiếm bác sĩ theo tên, chuyên khoa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-5 h-5 text-gray-500" />}
            className="w-full border border-gray-400 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
          {/* Filter button */}
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-3 border border-gray-400 rounded-xl hover:bg-gray-50 flex items-center gap-2 text-gray-800"
          >
            <Filter className="w-5 h-5" />
            Bộ Lọc
          </Button>

          {/* View mode toggle */}
          <div className="flex border border-gray-400 rounded-xl overflow-hidden">
            <button
              type="button"
              aria-label="Hiển thị dạng lưới"
              aria-pressed={viewMode === 'grid'}
              onClick={() => onViewModeChange('grid')}
              className={`p-3 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Hiển thị dạng danh sách"
              aria-pressed={viewMode === 'list'}
              onClick={() => onViewModeChange('list')}
              className={`p-3 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>

          <Button
            type="submit"
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium"
          >
            Tìm Kiếm
          </Button>
        </div>
      </form>

      {/* Advanced filters */}
      {showFilters && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Chuyên khoa
              </label>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <Award className="w-4 h-4" />
                </span>
                <select
                  onChange={(e) =>
                    onFilterChange({ specialty: e.target.value })
                  }
                  className="w-full border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 appearance-none bg-white transition-all"
                  style={{ paddingLeft: '2.25rem', paddingRight: '2rem' }}
                >
                  <option value="">Tất cả chuyên khoa</option>
                  {specialties.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
                <span className="absolute right-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Địa điểm
              </label>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <MapPin className="w-4 h-4" />
                </span>
                <select
                  disabled
                  title="Chưa có dữ liệu có cấu trúc cho bộ lọc này"
                  className="w-full border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 appearance-none bg-white transition-all"
                  style={{ paddingLeft: '2.25rem', paddingRight: '2rem' }}
                >
                  <option value="">Tất cả địa điểm</option>
                  {locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
                <span className="absolute right-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Kinh nghiệm
              </label>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <Calendar className="w-4 h-4" />
                </span>
                <select
                  disabled
                  title="Chưa có dữ liệu có cấu trúc cho bộ lọc này"
                  className="w-full border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 appearance-none bg-white transition-all"
                  style={{ paddingLeft: '2.25rem', paddingRight: '2rem' }}
                >
                  <option value="">Tất cả</option>
                  <option value="0-5">0-5 năm</option>
                  <option value="5-10">5-10 năm</option>
                  <option value="10-15">10-15 năm</option>
                  <option value="15+">15+ năm</option>
                </select>
                <span className="absolute right-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Đánh giá
              </label>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                </span>
                <select
                  disabled
                  title="Chưa có dữ liệu có cấu trúc cho bộ lọc này"
                  className="w-full border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 appearance-none bg-white transition-all"
                  style={{ paddingLeft: '2.25rem', paddingRight: '2rem' }}
                >
                  <option value="">Tất cả</option>
                  <option value="4">4+ sao</option>
                  <option value="4.5">4.5+ sao</option>
                  <option value="5">5 sao</option>
                </select>
                <span className="absolute right-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>

          {/* Quick filters */}
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-900 mb-3">
              Bộ lọc nhanh:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Đánh giá cao', filter: { rating: '4.5' } },
                { label: 'Kinh nghiệm dày dặn', filter: { experience: '10+' } },
                { label: 'Có lịch hôm nay', filter: { available: 'today' } },
                { label: 'Phí khám dưới 500k', filter: { maxFee: 500000 } },
              ].map((item, index) => (
                <button
                  key={index}
                  disabled={!('maxFee' in item.filter)}
                  title={
                    'maxFee' in item.filter
                      ? undefined
                      : 'Chưa có dữ liệu cho bộ lọc này'
                  }
                  onClick={() => onFilterChange(item.filter)}
                  className="quick-filter-pill px-3 py-1 text-sm bg-gray-50 text-gray-800 rounded-full hover:bg-blue-100 hover:text-blue-700 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import {
  ArrowUpDown,
  CheckCircle,
  ChevronDown,
  Filter,
  Grid3X3,
  List,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import { Button, Input } from '../ui';

interface SpecialistFiltersProps {
  onSearch: (query: string) => void;
  onFilterChange: (
    filters: Record<string, string | boolean | undefined>,
  ) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
}

export function SpecialistFilters({
  onSearch,
  onFilterChange,
  viewMode,
  onViewModeChange,
}: SpecialistFiltersProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <div className="filters-panel bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
      {/* Thanh tìm kiếm chính */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col lg:flex-row gap-4 items-center w-full"
      >
        <div className="flex-1 w-full">
          <Input
            type="text"
            placeholder="Tìm kiếm chuyên khoa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-5 h-5 text-gray-400" />}
            className="w-full border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
          {/* Nút bộ lọc */}
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 flex items-center gap-2 text-gray-800"
          >
            <Filter className="w-5 h-5" />
            Bộ Lọc
          </Button>

          {/* View mode toggle */}
          <div className="flex border border-gray-300 rounded-xl overflow-hidden">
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

          {/* Nút tìm kiếm */}
          <Button
            type="submit"
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium"
          >
            Tìm Kiếm
          </Button>
        </div>
      </form>

      {/* Bộ lọc mở rộng */}
      {showFilters && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sắp xếp theo
              </label>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ArrowUpDown className="w-4 h-4" />
                </span>
                <select
                  className="w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 appearance-none bg-white transition-all"
                  onChange={(e) => onFilterChange({ sortBy: e.target.value })}
                  style={{ paddingLeft: '2.25rem', paddingRight: '2rem' }}
                >
                  <option value="name">Tên chuyên khoa</option>
                  <option value="createdAt">Mới nhất</option>
                </select>
                <span className="absolute right-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Thứ tự
              </label>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ArrowUpDown className="w-4 h-4" />
                </span>
                <select
                  className="w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 appearance-none bg-white transition-all"
                  onChange={(e) =>
                    onFilterChange({ sortOrder: e.target.value })
                  }
                  style={{ paddingLeft: '2.25rem', paddingRight: '2rem' }}
                >
                  <option value="asc">Tăng dần</option>
                  <option value="desc">Giảm dần</option>
                </select>
                <span className="absolute right-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái
              </label>
              <div className="relative">
                <span className="absolute left-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <CheckCircle className="w-4 h-4" />
                </span>
                <select
                  className="w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 appearance-none bg-white transition-all"
                  disabled
                  title="Chuyên khoa hiện chưa có thuộc tính trạng thái"
                  style={{ paddingLeft: '2.25rem', paddingRight: '2rem' }}
                >
                  <option value="all">Tất cả</option>
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Không hoạt động</option>
                </select>
                <span className="absolute right-3 inset-y-0 flex items-center text-gray-500 pointer-events-none">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

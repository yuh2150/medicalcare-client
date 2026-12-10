'use client';
import { toPublicDoctor } from '@/services/models';
import { useQuery } from '@tanstack/react-query';

import { ErrorMessage } from '@/components/ui';
import { Breadcrumb, Container, Section } from '@/components/ui/Layout';
import { doctorApi } from '@/services';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DoctorCard } from './DoctorCard';
import { DoctorFilters } from './DoctorFilters';
import { DoctorSkeleton } from './DoctorSkeleton';

interface DoctorFilter {
  search?: string;
  specialty?: string;
  specialtyId?: string;
  maxFee?: number;
  location?: string;
  experience?: string;
  rating?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function DoctorsPageContent() {
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Initialize filters from URL params
  const [localFilters, setFilters] = useState<DoctorFilter>(() => {
    const specialtyParam = searchParams.get('specialty');
    const specialtyIdParam = searchParams.get('specialtyId');
    return {
      search: '',
      specialty: specialtyParam || '',
      specialtyId: specialtyIdParam || '',
      sortBy: 'name',
      sortOrder: 'asc',
    };
  });

  const filters = localFilters;
  const breadcrumbItems = useMemo(() => {
    const items = [
      { label: 'Trang Chủ', href: '/' },
      { label: 'Bác Sĩ', href: '/doctors' },
      ...(filters.specialty ? [{ label: filters.specialty, href: '#' }] : []),
    ];
    return items.map((item, index) => ({
      ...item,
      current: index === items.length - 1,
    }));
  }, [filters.specialty]);

  const pageQuery = useQuery({
    queryKey: ['doctors', filters, page],
    queryFn: async () => {
      const result = await doctorApi.getDoctors({
        ...filters,
        status: 'active',
        page,
        limit: 20,
      });
      return { ...result, data: result.data.map(toPublicDoctor) };
    },
  });
  const doctors = pageQuery.data;
  const loading = pageQuery.isPending;
  const error = pageQuery.error?.message ?? null;
  const handleSearch = (query: string) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, search: query }));
  };

  const handleFilterChange = (newFilters: Partial<DoctorFilter>) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      specialtyId:
        newFilters.specialty !== undefined ? undefined : prev.specialtyId,
    }));
  };

  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <Section background="white" padding="lg">
        <Container>
          {/* Breadcrumb */}
          <Breadcrumb items={breadcrumbItems} className="mb-6" />

          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {filters.specialty
                ? `Bác Sĩ ${filters.specialty}`
                : 'Đội Ngũ Bác Sĩ'}
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {filters.specialty
                ? `Danh sách bác sĩ chuyên khoa ${filters.specialty} giàu kinh nghiệm và tận tâm`
                : 'Gặp gỡ đội ngũ bác sĩ chuyên gia giàu kinh nghiệm và tận tâm với sức khỏe của bạn'}
            </p>
          </div>
        </Container>
      </Section>

      {/* Main Content */}
      <Section padding="lg">
        <Container>
          {/* Filters */}
          <DoctorFilters
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
          />

          {/* Results */}
          {loading ? (
            <DoctorSkeleton viewMode={viewMode} count={8} />
          ) : error ? (
            <div className="text-center py-12">
              <ErrorMessage message={error} />
            </div>
          ) : doctors && doctors.data.length > 0 ? (
            <>
              {/* Results info */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-gray-600">
                  Tìm thấy{' '}
                  <span className="font-semibold text-gray-900">
                    {doctors.pagination.total}
                  </span>{' '}
                  bác sĩ
                </p>
                <div className="text-sm text-gray-500">
                  Trang {doctors.pagination.page} /{' '}
                  {doctors.pagination.totalPages}
                </div>
              </div>

              {/* Doctor cards */}
              {viewMode === 'grid' ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {doctors.data.map((doctor) => (
                    <DoctorCard
                      key={doctor.id || doctor._id}
                      doctor={doctor}
                      viewMode="grid"
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {doctors.data.map((doctor) => (
                    <DoctorCard
                      key={doctor.id || doctor._id}
                      doctor={doctor}
                      viewMode="list"
                    />
                  ))}
                </div>
              )}

              {/* Pagination placeholder */}
              {doctors.pagination.totalPages > 1 && (
                <div className="flex justify-center mt-12">
                  <div className="text-sm text-gray-500">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Trang trước
                    </button>
                    <span className="mx-4">
                      {page}/{doctors.pagination.totalPages}
                    </span>
                    <button
                      disabled={!doctors.pagination.hasNext}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Trang sau
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500">
                <div className="text-6xl mb-4">👨‍⚕️</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Không tìm thấy bác sĩ
                </h3>
                <p>Vui lòng thử điều chỉnh bộ lọc tìm kiếm của bạn.</p>
              </div>
            </div>
          )}
        </Container>
      </Section>

      {/* Floating CTA */}
      <div className="fixed bottom-6 right-6 z-50">
        <button className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all duration-300">
          <span className="text-2xl">📞</span>
        </button>
      </div>
    </div>
  );
}

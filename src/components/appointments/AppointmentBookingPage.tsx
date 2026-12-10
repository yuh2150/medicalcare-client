"use client";
import { bookAppointment } from "@/services/booking";
import { toPublicDoctor } from "@/services/models";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import type { AppointmentBookingData } from "@/components/doctors/AppointmentBookingModal";
import { AppointmentScheduler } from "@/components/doctors/AppointmentScheduler";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { ErrorMessage, LoadingSpinner } from "@/components/ui";
import { Breadcrumb, Container, Section } from "@/components/ui/Layout";
import { useAuth } from "@/context/AuthContext";
import { doctorApi, planApi, specialistApi } from "@/services";
import { errorMessage } from "@/services/config";
import type { Doctor } from "@/types";
import type { Specialty } from "@/types/specialist";
import { Search, User } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface SearchFilters {
  specialtyId: string;
  doctorId: string;
  location: string;
}

export function AppointmentBookingPage({
  initialSpecialtyId = "",
}: {
  initialSpecialtyId?: string;
}) {
  const router = useRouter();
  const stripHtml = (value: string) =>
    value
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const { user, isAuthenticated } = useAuth();
  const [step, setStep] = useState<"search" | "select-doctor" | "book">(
    initialSpecialtyId ? "select-doctor" : "search",
  );
  const [filters, setFilters] = useState<SearchFilters>({
    specialtyId: initialSpecialtyId,
    doctorId: "",
    location: "",
  });

  // Data states
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // UI states
  const [submitting, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const breadcrumbItems = [
    { label: "Trang Chủ", href: "/" },
    { label: "Đặt Lịch Khám", href: "#" },
  ];

  const specialtyQuery = useQuery({
    queryKey: ["booking-specialties"],
    queryFn: () => specialistApi.getAllSpecialists(),
  });
  const doctorQuery = useQuery({
    queryKey: ["booking-doctors", filters.specialtyId],
    enabled: !!filters.specialtyId,
    queryFn: async () =>
      (await doctorApi.getDoctorsBySpecialty(filters.specialtyId)).map(
        toPublicDoctor,
      ),
  });
  const scheduleQuery = useQuery({
    queryKey: ["schedule", selectedDoctor?.id],
    enabled: !!selectedDoctor,
    queryFn: () => planApi.getPlansByDoctor(selectedDoctor!.id!),
  });
  const loading =
    submitting ||
    specialtyQuery.isPending ||
    (!!filters.specialtyId && doctorQuery.isPending) ||
    (!!selectedDoctor && scheduleQuery.isPending);
  const error =
    specialtyQuery.error?.message ??
    doctorQuery.error?.message ??
    scheduleQuery.error?.message ??
    null;
  const specialties: Specialty[] = specialtyQuery.data ?? [];
  const doctors = doctorQuery.data ?? [];
  const doctorPlans = scheduleQuery.data ?? [];
  const handleSpecialtyChange = (specialtyId: string) => {
    setFilters((prev) => ({ ...prev, specialtyId }));
    setSelectedDoctor(null);

    if (specialtyId) {
      setStep("select-doctor");
    }
  };

  const handleDoctorSelect = async (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setStep("book");
  };

  const handleBookAppointment = async (bookingData: AppointmentBookingData) => {
    if (!isAuthenticated || !user || !selectedDoctor) {
      throw new Error("Vui lòng đăng nhập để đặt lịch khám.");
    }

    if (user.role !== "customer" && user.role !== "admin") {
      throw new Error(
        "Chỉ khách hàng hoặc quản trị viên mới có thể đặt lịch khám.",
      );
    }

    try {
      setLoading(true);

      await bookAppointment(
        user.id,
        selectedDoctor.id || selectedDoctor._id || "",
        doctorPlans,
        bookingData,
      );
      alert(
        "Đặt lịch thành công! Chúng tôi sẽ liên hệ với bạn để xác nhận lịch khám.",
      );

      // Reset form
      setStep("search");
      setFilters({ specialtyId: "", doctorId: "", location: "" });
      setSelectedDoctor(null);
    } catch (error: unknown) {
      console.error("Error booking appointment:", error);
      alert(errorMessage(error));
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialty?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Section background="white" padding="lg">
        <Container>
          <Breadcrumb items={breadcrumbItems} className="mb-6" />
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Đặt Lịch Khám
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Tìm kiếm bác sĩ phù hợp và đặt lịch khám một cách dễ dàng
            </p>
          </div>
        </Container>
      </Section>

      {/* Progress Steps */}
      <Section background="gray" padding="sm">
        <Container>
          <div className="flex items-center justify-center space-x-2 sm:space-x-8 py-4">
            <div
              className={`flex items-center gap-2 ${step === "search" ? "text-blue-600" : step === "select-doctor" || step === "book" ? "text-green-600" : "text-gray-400"}`}
            >
              <div
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === "search"
                    ? "bg-blue-600 text-white"
                    : step === "select-doctor" || step === "book"
                      ? "bg-green-600 text-white"
                      : "bg-gray-300 text-gray-600"
                }`}
              >
                1
              </div>
              <span className="text-xs sm:text-base font-medium">
                Chọn Chuyên Khoa
              </span>
            </div>

            <div
              className={`w-4 sm:w-12 h-0.5 ${step === "select-doctor" || step === "book" ? "bg-green-600" : "bg-gray-300"}`}
            ></div>

            <div
              className={`flex items-center gap-2 ${step === "select-doctor" ? "text-blue-600" : step === "book" ? "text-green-600" : "text-gray-400"}`}
            >
              <div
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === "select-doctor"
                    ? "bg-blue-600 text-white"
                    : step === "book"
                      ? "bg-green-600 text-white"
                      : "bg-gray-300 text-gray-600"
                }`}
              >
                2
              </div>
              <span className="text-xs sm:text-base font-medium">
                Chọn Bác Sĩ
              </span>
            </div>

            <div
              className={`w-4 sm:w-12 h-0.5 ${step === "book" ? "bg-green-600" : "bg-gray-300"}`}
            ></div>

            <div
              className={`flex items-center gap-2 ${step === "book" ? "text-blue-600" : "text-gray-400"}`}
            >
              <div
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === "book"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-300 text-gray-600"
                }`}
              >
                3
              </div>
              <span className="text-xs sm:text-base font-medium">Đặt Lịch</span>
            </div>
          </div>
        </Container>
      </Section>

      {/* Main Content */}
      <Section padding="xl">
        <Container>
          {error && (
            <div className="mb-6">
              <ErrorMessage message={error} />
            </div>
          )}

          {/* Step 1: Search Specialty */}
          {step === "search" && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                  Chọn Chuyên Khoa Khám
                </h2>

                {loading ? (
                  <div className="flex justify-center py-12">
                    <LoadingSpinner />
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {specialties.map((specialty) => {
                      const description = stripHtml(
                        specialty.description || "Khám và điều trị chuyên khoa",
                      );

                      return (
                        <button
                          key={specialty.id || specialty._id}
                          onClick={() =>
                            handleSpecialtyChange(
                              specialty.id || specialty._id || "",
                            )
                          }
                          className="p-5 min-h-[120px] text-left border-2 border-gray-200 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors shrink-0">
                              {specialty.image || specialty.thumbnail ? (
                                <div className="w-9 h-9 rounded-lg bg-white/70 p-1">
                                  <Image
                                    src={
                                      specialty.image ||
                                      specialty.thumbnail ||
                                      ""
                                    }
                                    alt={specialty.name}
                                    width={36}
                                    height={36}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                              ) : (
                                <span className="text-2xl">🏥</span>
                              )}
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900 group-hover:text-blue-700">
                                {specialty.name}
                              </h3>
                              <p className="text-sm text-gray-600 line-clamp-2">
                                {description}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Select Doctor */}
          {step === "select-doctor" && (
            <div className="max-w-6xl mx-auto">
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Chọn Bác Sĩ
                  </h2>
                  <button
                    onClick={() => setStep("search")}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    ← Quay lại chọn chuyên khoa
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative mb-6">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm bác sĩ theo tên hoặc chuyên khoa..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {loading ? (
                  <div className="flex justify-center py-12">
                    <LoadingSpinner />
                  </div>
                ) : filteredDoctors.length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDoctors.map((doctor) => (
                      <DoctorCard
                        key={doctor.id || doctor._id}
                        doctor={doctor}
                        onSelect={() => handleDoctorSelect(doctor)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Không tìm thấy bác sĩ
                    </h3>
                    <p className="text-gray-600">
                      Thử thay đổi từ khóa tìm kiếm hoặc chọn chuyên khoa khác.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Book Appointment */}
          {step === "book" && selectedDoctor && (
            <div className="max-w-6xl mx-auto">
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Đặt Lịch Khám
                  </h2>
                  <button
                    onClick={() => setStep("select-doctor")}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    ← Quay lại chọn bác sĩ
                  </button>
                </div>

                {/* Selected Doctor Info */}
                <div className="bg-blue-50 rounded-2xl p-6 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Dr. {selectedDoctor.name}
                      </h3>
                      <p className="text-blue-600 font-medium">
                        {selectedDoctor.specialty}
                      </p>
                      {selectedDoctor.experience && (
                        <p className="text-sm text-gray-600">
                          {selectedDoctor.experience}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Authentication Check */}
                {!isAuthenticated ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User className="w-8 h-8 text-yellow-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Cần Đăng Nhập
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Bạn cần đăng nhập để có thể đặt lịch khám.
                    </p>
                    <button
                      onClick={() => router.push("/login")}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Đăng Nhập
                    </button>
                  </div>
                ) : user?.role !== "customer" && user?.role !== "admin" ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User className="w-8 h-8 text-red-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Quyền Truy Cập Bị Hạn Chế
                    </h3>
                    <p className="text-gray-600">
                      Chỉ khách hàng hoặc quản trị viên mới có thể đặt lịch
                      khám.
                    </p>
                  </div>
                ) : (
                  /* Appointment Scheduler */
                  <AppointmentScheduler
                    plans={doctorPlans}
                    doctor={selectedDoctor}
                    onBookAppointment={handleBookAppointment}
                  />
                )}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </div>
  );
}

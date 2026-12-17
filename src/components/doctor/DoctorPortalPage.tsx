'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  CheckCircle,
  ClipboardCheck,
  Clock,
  FileText,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient, errorMessage, isRecord } from '@/services/config';

interface DoctorAppointmentItem {
  id: string;
  customerName?: string;
  date: string;
  timeSlot: string;
  status: string;
  reason?: string;
}

interface DoctorPlanItem {
  id: string;
  date: string;
  timeSlots: Array<{ time: string; isBooked: boolean }>;
}

interface ClinicalReviewItem {
  id: string;
  title?: string;
  tool?: string;
  status: string;
  summary?: string;
  patientName?: string;
}

type DoctorTab = 'appointments' | 'plans' | 'reviews';

export function DoctorPortalPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<DoctorTab>('appointments');
  const [appointments, setAppointments] = useState<DoctorAppointmentItem[]>([]);
  const [plans, setPlans] = useState<DoctorPlanItem[]>([]);
  const [reviews, setReviews] = useState<ClinicalReviewItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user)) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, user, router]);

  const loadDoctorData = useCallback(async () => {
    if (!user || (user.role !== 'doctor' && user.role !== 'admin')) return;
    try {
      const [apptRes, planRes, reviewRes] = await Promise.allSettled([
        apiClient.get('/appointments/doctor/me', { params: { limit: 50 } }),
        apiClient.get('/plans/doctor/me', { params: { limit: 30 } }),
        apiClient.get('/assistant/reviews'),
      ]);

      if (apptRes.status === 'fulfilled' && isRecord(apptRes.value.data) && Array.isArray(apptRes.value.data.data)) {
        setAppointments(
          apptRes.value.data.data.filter(isRecord).map((row) => ({
            id: String(row.id ?? row._id ?? ''),
            customerName: typeof row.customerName === 'string' ? row.customerName : undefined,
            date: String(row.date ?? '').slice(0, 10),
            timeSlot: String(row.timeSlot ?? ''),
            status: String(row.status ?? 'pending'),
            reason: typeof row.reason === 'string' ? row.reason : undefined,
          })),
        );
      }

      if (planRes.status === 'fulfilled' && isRecord(planRes.value.data) && Array.isArray(planRes.value.data.data)) {
        setPlans(
          planRes.value.data.data.filter(isRecord).map((row) => ({
            id: String(row.id ?? row._id ?? ''),
            date: String(row.date ?? '').slice(0, 10),
            timeSlots: Array.isArray(row.timeSlots)
              ? row.timeSlots.filter(isRecord).map((slot) => ({
                  time: String(slot.time ?? ''),
                  isBooked: Boolean(slot.isBooked),
                }))
              : [],
          })),
        );
      }

      if (reviewRes.status === 'fulfilled' && Array.isArray(reviewRes.value.data)) {
        setReviews(
          reviewRes.value.data.filter(isRecord).map((row) => ({
            id: String(row.id ?? row._id ?? ''),
            title: typeof row.title === 'string' ? row.title : undefined,
            tool: typeof row.tool === 'string' ? row.tool : undefined,
            status: String(row.status ?? 'pending_review'),
            summary: typeof row.summary === 'string' ? row.summary : undefined,
            patientName: typeof row.patientName === 'string' ? row.patientName : undefined,
          })),
        );
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    if (user && (user.role === 'doctor' || user.role === 'admin')) {
      Promise.resolve().then(() => {
        if (active) void loadDoctorData();
      });
    }
    return () => {
      active = false;
    };
  }, [user, loadDoctorData]);

  async function updateAppointmentStatus(id: string, status: 'confirmed' | 'completed') {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await apiClient.put(`/appointments/${encodeURIComponent(id)}/confirm`, {
        status,
      });
      setNotice(
        status === 'confirmed'
          ? 'Đã xác nhận lịch hẹn thành công.'
          : 'Đã hoàn thành buổi khám và mở luồng chăm sóc sau khám.',
      );
      await loadDoctorData();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function decideReview(id: string, decision: 'approved' | 'rejected') {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await apiClient.post(`/assistant/reviews/${encodeURIComponent(id)}/decision`, {
        decision,
      });
      setNotice(
        decision === 'approved'
          ? 'Đã phê duyệt bản nháp lâm sàng.'
          : 'Đã từ chối bản nháp lâm sàng.',
      );
      await loadDoctorData();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-sm text-gray-600">Đang kiểm tra quyền truy cập...</p>
      </div>
    );
  }

  if (user.role !== 'doctor' && user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto my-12 rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <h1 className="text-xl font-semibold text-red-900">Truy cập bị từ chối</h1>
        <p className="mt-2 text-sm text-red-700">
          Cổng Bác sĩ chỉ dành cho tài khoản bác sĩ hoặc quản trị viên được phân quyền.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cổng Bác Sĩ (Doctor Portal)</h1>
          <p className="text-sm text-gray-600">
            Xin chào, {user.name}. Quản lý lịch hẹn, lịch làm việc và kiểm duyệt bản nháp AI lâm sàng.
          </p>
        </div>
        <Link
          href="/ai-assistant"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          <Sparkles className="h-4 w-4" />
          Trợ lý AI &amp; Nghiên cứu Skin22
        </Link>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {notice}
        </div>
      )}

      <nav className="flex flex-wrap gap-2" aria-label="Chức năng bác sĩ">
        <button
          type="button"
          onClick={() => setTab('appointments')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
            tab === 'appointments'
              ? 'bg-blue-700 text-white'
              : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Lịch hẹn của tôi ({appointments.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('plans')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
            tab === 'plans'
              ? 'bg-blue-700 text-white'
              : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Clock className="h-4 w-4" />
          Lịch làm việc ({plans.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('reviews')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
            tab === 'reviews'
              ? 'bg-blue-700 text-white'
              : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          Kiểm duyệt lâm sàng ({reviews.length})
        </button>
      </nav>

      {loadingData && <p className="text-sm text-gray-500">Đang tải dữ liệu...</p>}

      {tab === 'appointments' && (
        <section className="space-y-3" aria-label="Danh sách lịch hẹn của bác sĩ">
          {appointments.length === 0 ? (
            <p className="rounded-lg border bg-white p-6 text-sm text-gray-500">
              Chưa có lịch hẹn nào được phân công.
            </p>
          ) : (
            appointments.map((appt) => (
              <div
                key={appt.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-gray-900">
                    {appt.customerName || 'Bệnh nhân'} — {appt.date} ({appt.timeSlot})
                  </p>
                  <p className="text-xs text-gray-600">
                    Trạng thái: <span className="font-medium uppercase">{appt.status}</span>
                    {appt.reason ? ` · Lý do: ${appt.reason}` : ''}
                  </p>
                </div>
                {appt.status === 'pending' && (
                  <button
                    type="button"
                    disabled={busyId === appt.id}
                    onClick={() => void updateAppointmentStatus(appt.id, 'confirmed')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Xác nhận lịch hẹn
                  </button>
                )}
                {appt.status === 'confirmed' && (
                  <button
                    type="button"
                    disabled={busyId === appt.id}
                    onClick={() => void updateAppointmentStatus(appt.id, 'completed')}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Hoàn thành khám
                  </button>
                )}
                {appt.status === 'completed' && (
                  <Link
                    href="/ai-assistant"
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800 hover:bg-blue-100"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Tạo ghi chú / Nhắc tái khám
                  </Link>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'plans' && (
        <section className="space-y-3" aria-label="Lịch làm việc của bác sĩ">
          {plans.length === 0 ? (
            <p className="rounded-lg border bg-white p-6 text-sm text-gray-500">
              Chưa có kế hoạch khám nào.
            </p>
          ) : (
            plans.map((plan) => (
              <div key={plan.id} className="rounded-xl border bg-white p-4 shadow-sm space-y-2">
                <p className="font-semibold text-gray-900">Ngày {plan.date}</p>
                <div className="flex flex-wrap gap-2">
                  {plan.timeSlots.map((slot) => (
                    <span
                      key={slot.time}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                        slot.isBooked
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {slot.time} · {slot.isBooked ? 'Đã đặt' : 'Còn trống'}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'reviews' && (
        <section className="space-y-3" aria-label="Hàng đợi kiểm duyệt lâm sàng">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900 flex items-center gap-2">
            <FileText className="h-4 w-4 shrink-0" />
            <span>
              Bản nháp AI chỉ mang tính hỗ trợ, yêu cầu bác sĩ độc lập kiểm duyệt trước khi sử dụng.
            </span>
          </div>
          {reviews.length === 0 ? (
            <p className="rounded-lg border bg-white p-6 text-sm text-gray-500">
              Không có bản nháp chờ kiểm duyệt.
            </p>
          ) : (
            reviews.map((item) => (
              <div key={item.id} className="rounded-xl border bg-white p-4 shadow-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-gray-900">
                    {item.title || item.tool || 'Bản nháp lâm sàng'}
                    {item.patientName ? ` — ${item.patientName}` : ''}
                  </p>
                  <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                    {item.status}
                  </span>
                </div>
                {item.summary && <p className="text-sm text-gray-700 whitespace-pre-wrap">{item.summary}</p>}
                {item.status === 'pending_review' && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void decideReview(item.id, 'approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      Phê duyệt
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void decideReview(item.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Từ chối
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}

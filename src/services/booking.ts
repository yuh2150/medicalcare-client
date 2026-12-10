import type { AppointmentBookingData } from '@/types/booking';
import appointmentApi from './appointmentApi';

export function bookAppointment(
  customerId: string,
  doctorId: string,
  plans: readonly { id?: string; _id?: string; date: string }[],
  booking: AppointmentBookingData,
) {
  const plan = plans.find((item) => (item.id ?? item._id) === booking.planId);
  if (!plan) throw new Error('Không tìm thấy lịch đã chọn. Vui lòng chọn lại.');
  if (!doctorId || !customerId) throw new Error('Không đủ thông tin đặt lịch');
  const patient = booking.patientInfo;
  return appointmentApi.createAppointment({
    customerId,
    doctorId,
    planId: booking.planId,
    date: plan.date.slice(0, 10),
    timeSlot: booking.timeSlot.time,
    reason: patient.notes || 'Khám tổng quát',
    notes: `Tên: ${patient.name}, SĐT: ${patient.phone}${patient.email ? `, Email: ${patient.email}` : ''}${patient.notes ? `, Ghi chú: ${patient.notes}` : ''}`,
  });
}

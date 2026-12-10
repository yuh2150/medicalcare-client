import type { TimeSlot } from './index';
export interface AppointmentBookingData {
  planId: string;
  timeSlot: TimeSlot;
  patientInfo: { name: string; phone: string; email: string; notes?: string };
}

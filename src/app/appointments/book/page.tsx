import { AppointmentBookingPage } from '@/components/appointments';

export default async function BookAppointmentPage({ searchParams }: { searchParams: Promise<{ specialtyId?: string | string[] }> }) {
  const { specialtyId } = await searchParams;
  const initialSpecialtyId = typeof specialtyId === 'string' && /^[a-f0-9]{24}$/i.test(specialtyId) ? specialtyId : '';
  return <AppointmentBookingPage initialSpecialtyId={initialSpecialtyId} />;
}

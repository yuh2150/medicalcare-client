'use client';

import {
  AdminLoginPage,
  AppointmentsPage,
  AuditLogsPage,
  DoctorsPage,
  ImagesPage,
  NewsPage,
  OrdersPage,
  PlansPage,
  SpecialistsPage,
  UsersPage,
} from '@/components/admin';
import AdminDashboard from '@/components/admin/AdminDashboard';
import DocumentsPage from '@/components/admin/pages/DocumentsPage';
import SkinResearchPage from '@/components/admin/pages/SkinResearchPage';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminProtectedRoute from '@/components/admin/AdminProtectedRoute';
import { AdminProvider } from '@/context/AdminContext';
import { usePathname } from 'next/navigation';

export default function AdminApp() {
  const pathname = usePathname();

  // Determine which component to render based on the pathname
  const renderContent = () => {
    if (pathname === '/admin/login') {
      return <AdminLoginPage />;
    }

    // All other admin routes need authentication
    return (
      <AdminProtectedRoute>
        <AdminLayout>
          {(() => {
            switch (pathname) {
              case '/admin/skin-model':
                return <SkinResearchPage />;
              case '/admin':
              case '/admin/dashboard':
                return <AdminDashboard />;
              case '/admin/users':
                return <UsersPage />;
              case '/admin/doctors':
                return (
                  <AdminProtectedRoute requiredPermission="doctors.write">
                    <DoctorsPage />
                  </AdminProtectedRoute>
                );
              case '/admin/specialists':
                return (
                  <AdminProtectedRoute requiredPermission="doctors.write">
                    <SpecialistsPage />
                  </AdminProtectedRoute>
                );
              case '/admin/plans':
                return (
                  <AdminProtectedRoute requiredPermission="doctors.write">
                    <PlansPage />
                  </AdminProtectedRoute>
                );
              case '/admin/orders':
                return (
                  <AdminProtectedRoute requiredPermission="orders.write">
                    <OrdersPage />
                  </AdminProtectedRoute>
                );
              case '/admin/appointments':
                return (
                  <AdminProtectedRoute requiredPermission="appointments.write">
                    <AppointmentsPage />
                  </AdminProtectedRoute>
                );
              case '/admin/news':
                return (
                  <AdminProtectedRoute requiredPermission="news.write">
                    <NewsPage />
                  </AdminProtectedRoute>
                );
              case '/admin/images':
                return (
                  <AdminProtectedRoute requiredPermission="news.write">
                    <ImagesPage />
                  </AdminProtectedRoute>
                );
              case '/admin/documents':
                return <AdminProtectedRoute requiredRole="admin"><DocumentsPage /></AdminProtectedRoute>;
              case '/admin/audit-logs':
                return (
                  <AdminProtectedRoute
                    requiredPermission="audit.read"
                    requiredRole="admin"
                  >
                    <AuditLogsPage />
                  </AdminProtectedRoute>
                );
              case '/admin/test-roles':
                return (
                  <div className="text-center py-12">
                    <p className="text-gray-600">
                      Truy cập /admin/test-roles để kiểm tra hệ thống role
                    </p>
                  </div>
                );
              default:
                return (
                  <div className="text-center py-12">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">
                      404 - Không tìm thấy trang
                    </h1>
                    <p className="text-gray-600">
                      Trang bạn đang tìm kiếm không tồn tại.
                    </p>
                  </div>
                );
            }
          })()}
        </AdminLayout>
      </AdminProtectedRoute>
    );
  };

  return <AdminProvider>{renderContent()}</AdminProvider>;
}

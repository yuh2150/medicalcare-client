'use client';

import {
  Calendar,
  ClipboardList,
  FileSearch,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Stethoscope,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

// Navigation items (Demo MVP scope: excludes legacy payment orders & old skin tester)
const navigationItems = [
  { name: 'Tài liệu', href: '/admin/documents', icon: FileText, permission: 'admin.read' as const },
  {
    name: 'Dashboard',
    href: '/admin/dashboard',
    icon: LayoutDashboard,
    permission: 'admin.read' as const,
  },
  {
    name: 'Người dùng',
    href: '/admin/users',
    icon: Users,
    permission: 'users.read' as const,
  },
  {
    name: 'Bác sĩ',
    href: '/admin/doctors',
    icon: UserCheck,
    permission: 'doctors.read' as const,
  },
  {
    name: 'Chuyên khoa',
    href: '/admin/specialists',
    icon: Stethoscope,
    permission: 'doctors.read' as const,
  },
  {
    name: 'Quản lý kế hoạch',
    href: '/admin/plans',
    icon: ClipboardList,
    permission: 'doctors.read' as const,
  },
  {
    name: 'Lịch hẹn',
    href: '/admin/appointments',
    icon: Calendar,
    permission: 'appointments.read' as const,
  },
  {
    name: 'Tin tức',
    href: '/admin/news',
    icon: FileText,
    permission: 'news.read' as const,
  },
  {
    name: 'Hình ảnh',
    href: '/admin/images',
    icon: Images,
    permission: 'news.read' as const,
  },
  {
    name: 'Audit Logs',
    href: '/admin/audit-logs',
    icon: FileSearch,
    permission: 'audit.read' as const,
  },
];

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user, hasPermission, logout } = useAdmin();

  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [] = useState(false);

  const filteredNavigation = navigationItems.filter((item) =>
    hasPermission(item.permission) && (item.href !== '/admin/documents' || user?.role === 'admin'),
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <Link href="/admin/dashboard" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Admin Panel</span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md text-gray-500 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-4 px-4">
          <ul className="space-y-2">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Info at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="text-xs text-gray-500 mb-2">
            Đăng nhập với tư cách:
          </div>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
              <Shield className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">
                {user?.name}
              </div>
              <div className="text-xs text-gray-500 capitalize">
                {user?.role}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex-1 min-w-0">
              <nav className="flex" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-4">
                  <li>
                    <Link
                      href="/admin/dashboard"
                      className="text-gray-400 hover:text-gray-500"
                    >
                      Admin
                    </Link>
                  </li>
                  <li>
                    <div className="flex items-center">
                      <svg
                        className="shrink-0 h-5 w-5 text-gray-300"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="ml-4 text-sm font-medium text-gray-500 capitalize">
                        {pathname?.split('/').pop()?.replace('-', ' ') ||
                          'Admin'}
                      </span>
                    </div>
                  </li>
                </ol>
              </nav>
            </div>

            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

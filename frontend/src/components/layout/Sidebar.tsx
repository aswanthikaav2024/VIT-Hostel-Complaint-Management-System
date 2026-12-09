import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { VitLogo } from '../common/VitLogo';
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Bell,
  MessageSquare,
  User,
  HelpCircle,
  LogOut,
  Users,
  Wrench,
  Layers,
  BarChart3,
  Settings,
  ListTodo,
  History,
  Shield,
  RefreshCw,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { user, logout, isStudent, isAdmin, isStaff, login } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleLinks = () => {
    if (isStudent) {
      return [
        { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/student/complaints', label: 'My Complaints', icon: ClipboardList },
        { to: '/student/complaints/new', label: 'New Complaint', icon: PlusCircle },
        {
          to: '/student/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
        { to: '/student/feedback', label: 'Feedback', icon: MessageSquare },
        { to: '/student/profile', label: 'Profile', icon: User },
        { to: '/help', label: 'Help & Support', icon: HelpCircle },
      ];
    }

    if (isAdmin) {
      return [
        { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/complaints', label: 'All Complaints', icon: ClipboardList },
        { to: '/admin/assignments', label: 'Assignment Queue', icon: ListTodo },
        { to: '/admin/students', label: 'Students Directory', icon: Users },
        { to: '/admin/staff', label: 'Staff & Technicians', icon: Wrench },
        { to: '/admin/categories', label: 'Categories', icon: Layers },
        { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
        {
          to: '/admin/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
        { to: '/admin/settings', label: 'Settings & SLAs', icon: Settings },
        { to: '/admin/profile', label: 'Admin Profile', icon: Shield },
      ];
    }

    if (isStaff) {
      return [
        { to: '/staff/dashboard', label: 'Work Dashboard', icon: LayoutDashboard },
        { to: '/staff/complaints', label: 'Assigned Work Orders', icon: ClipboardList },
        { to: '/staff/history', label: 'Completed History', icon: History },
        {
          to: '/staff/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
        { to: '/staff/profile', label: 'Staff Profile', icon: User },
      ];
    }

    return [];
  };

  const navLinks = getRoleLinks();

  // Quick switch role demo helpers
  const handleQuickSwitch = async (roleName: 'STUDENT' | 'ADMIN' | 'STAFF') => {
    if (roleName === 'STUDENT') {
      await login('24BRS1333', 'password123', 'STUDENT');
      navigate('/student/dashboard');
    } else if (roleName === 'ADMIN') {
      await login('admin', 'admin123', 'ADMIN');
      navigate('/admin/dashboard');
    } else if (roleName === 'STAFF') {
      await login('STF-NET-01', 'staff123', 'STAFF');
      navigate('/staff/dashboard');
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200/90 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header Branding */}
        <div className="h-16 flex items-center px-5 border-b border-slate-100">
          <VitLogo size="sm" showSubtitle={false} />
        </div>

        {/* User Identity Chip */}
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-vit-100 border border-vit-200 text-vit-800 flex items-center justify-center font-bold text-xs">
              {user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user?.fullName || user?.username}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                  {user?.role} PORTAL
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
                    isActive
                      ? 'bg-vit-50 text-vit-800 font-bold border border-vit-200/80 shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-vit-700" />
                  <span>{link.label}</span>
                </div>
                {link.badge !== undefined && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Demo Fast Role Switcher & Logout */}
        <div className="p-3 border-t border-slate-100 space-y-2 bg-slate-50/40">
          <div className="p-2 bg-white rounded-lg border border-slate-200 text-[10px] text-slate-500">
            <span className="font-semibold text-slate-700 block mb-1">Demo Role Switcher:</span>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => handleQuickSwitch('STUDENT')}
                className={`py-1 px-1 text-center font-bold rounded ${
                  isStudent ? 'bg-vit-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => handleQuickSwitch('ADMIN')}
                className={`py-1 px-1 text-center font-bold rounded ${
                  isAdmin ? 'bg-vit-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickSwitch('STAFF')}
                className={`py-1 px-1 text-center font-bold rounded ${
                  isStaff ? 'bg-vit-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Staff
              </button>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

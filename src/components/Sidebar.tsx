'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import toast from 'react-hot-toast';
import type { NavItem } from '@/types';

const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: '⚡', section: null },
  {
    href: '/dashboard/sites',
    label: 'Sites',
    icon: '🏗️',
    section: 'Admin',
    adminOnly: true,
  },
  {
    href: '/dashboard/employees',
    label: 'Employees',
    icon: '👷',
    section: 'Admin',
    adminOnly: true,
  },
  {
    href: '/dashboard/users',
    label: 'User Management',
    icon: '👤',
    section: 'Admin',
    adminOnly: true,
  },
  {
    href: '/dashboard/attendance',
    label: 'Attendance Entry',
    icon: '📋',
    section: 'Operations',
  },
  {
    href: '/dashboard/reports/employee',
    label: 'Employee Report',
    icon: '📈',
    section: 'Reports',
  },
  {
    href: '/dashboard/reports/monthly',
    label: 'Monthly Summary',
    icon: '📊',
    section: 'Reports',
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isAdmin = user?.role === 'admin';
  const visible = NAV.filter((n) => !n.adminOnly || isAdmin);
  const sections = [...new Set(visible.map((n) => n.section))];

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out.');
    router.push('/');
  };

  return (
    <aside className="w-60 min-w-[240px] bg-[#10121a] border-r border-border flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-border">
        <span className="font-display text-2xl font-black text-brand tracking-wide">
          ⚡ CONST<span className="text-amber-400">RUCT</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2">
        {sections.map((sec) => (
          <div key={sec ?? '__none'}>
            {sec && (
              <div className="px-3 pt-4 pb-1 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
                {sec}
              </div>
            )}
            {visible
              .filter((n) => n.section === sec)
              .map((n) => (
                <div
                  key={n.href}
                  onClick={() => router.push(n.href)}
                  className={`nav-item ${pathname === n.href ? 'active' : ''}`}
                >
                  <span className="w-5 text-center">{n.icon}</span>
                  {n.label}
                </div>
              ))}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-border">
        <div className="text-sm font-semibold text-slate-200">
          {user?.first_name} {user?.last_name}
        </div>
        <div className="text-xs text-slate-600 capitalize mb-3">
          {user?.role}
        </div>
        <button
          onClick={handleLogout}
          className="w-full py-2 text-xs font-medium text-slate-500 bg-[#1e2130] border border-border-strong rounded-md hover:bg-border-strong hover:text-slate-300 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}

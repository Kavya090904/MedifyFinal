import { useAuth } from '@/contexts/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { UserRole, NavItem } from '@/types';
import {
  Home,
  FileText,
  Receipt,
  Users,
  Stethoscope,
  Pill,
  Calculator,
  BarChart3,
  CheckSquare,
  Search,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
  ClipboardList,
  FileSearch,
  Activity,
  Building2,
  Shield,
  Database,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const roleNavItems: Record<UserRole, NavItem[]> = {
  student: [
    { title: 'Dashboard', href: '/dashboard', icon: Home },
    { title: 'Requisition Slip', href: '/generate-slip', icon: FileText },
    { title: 'My Slips', href: '/my-slips', icon: ClipboardList },
    { title: 'Bills', href: '/bills', icon: Receipt },
  ],
  counselor: [
    { title: 'Dashboard', href: '/dashboard', icon: Home },
    { title: 'Requisition Slip', href: '/generate-slip', icon: FileText },
    { title: 'Pending Approvals', href: '/pending-approvals', icon: CheckSquare, badge: 5 },
    { title: 'Verify Students', href: '/student-verification', icon: UserCheck },
    { title: 'Student Search', href: '/student-search', icon: Search },
  ],
  receptionist: [
    { title: 'Dashboard', href: '/dashboard', icon: Home },
    { title: 'Verify Slips', href: '/verify-slips', icon: FileSearch },
    { title: 'Patient Check-in', href: '/patient-checkin', icon: Users },
    { title: 'Generate IPD Bill', href: '/generate-ipd-bill', icon: Receipt },
  ],
  pharmacist: [
    { title: 'Dashboard', href: '/dashboard', icon: Home },
    { title: 'Generate OPD Bill', href: '/generate-opd-bill', icon: Receipt },
  ],
  accountant: [
    { title: 'Dashboard', href: '/dashboard', icon: Home },
    { title: 'Expense Reports', href: '/expense-reports', icon: Calculator },
    { title: 'Department Expenses', href: '/department-expenses', icon: Building2 },
    { title: 'Monthly Summary', href: '/monthly-summary', icon: BarChart3 },
  ],
  hod: [
    { title: 'Dashboard', href: '/dashboard', icon: Home },
    { title: 'Analytics', href: '/analytics', icon: Activity },
    { title: 'Reports', href: '/reports', icon: BarChart3 },
    { title: 'Counselor Assignment', href: '/counselor-assignment', icon: CheckSquare },
  ],
  admin: [
    { title: 'Admin Dashboard', href: '/dashboard', icon: Shield },
    { title: 'User Management', href: '/admin/users', icon: Users },
    { title: 'Assign Counselor', href: '/counselor-assignment', icon: CheckSquare },
    { title: 'System Records', href: '/admin/records', icon: Database },
    { title: 'Analytics', href: '/analytics', icon: Activity },
  ],
};

const roleLabels: Record<UserRole, string> = {
  student: 'Student Portal',
  counselor: 'Counselor Portal',
  receptionist: 'Reception Desk',
  pharmacist: 'Pharmacy Portal',
  accountant: 'Accounts Portal',
  hod: 'HOD Dashboard',
  admin: 'System Admin',
};

export function AppSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!user) return null;

  const navItems = roleNavItems[user.role];
  const roleLabel = roleLabels[user.role];

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300',
        isCollapsed ? 'w-[72px]' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sidebar-foreground">Medify</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {isCollapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* Role Label */}
      {!isCollapsed && (
        <div className="px-4 py-3">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {roleLabel}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-primary font-medium'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground',
                isCollapsed && 'justify-center px-2'
              )}
            >
              <Icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-sidebar-primary')} />
              {!isCollapsed && (
                <>
                  <span className="flex-1">{item.title}</span>
                  {item.badge && (
                    <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border">
        <Link
          to="/settings"
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors',
            isCollapsed && 'justify-center px-2'
          )}
        >
          <Settings className="w-5 h-5" />
          {!isCollapsed && <span>Settings</span>}
        </Link>
        <button
          onClick={logout}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/70 hover:bg-emergency-light hover:text-emergency transition-colors',
            isCollapsed && 'justify-center px-2'
          )}
        >
          <LogOut className="w-5 h-5" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

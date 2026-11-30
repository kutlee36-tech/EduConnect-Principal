import React from "react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardEdit,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  School,
  Settings,
  Users,
  UserCheck,
  X,
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useEduConnect } from "@/src/lib/store";
import type { NavPage } from "@/src/types/educonnect";

interface NavItem {
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "learners", label: "Learners", icon: GraduationCap },
  { id: "teachers", label: "Teachers", icon: Users },
  { id: "classes", label: "Classes", icon: School },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "marks", label: "Marks", icon: ClipboardEdit },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "parents", label: "Parents", icon: UserCheck },
];

export function Sidebar() {
  const {
    activePage,
    setActivePage,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    notifications,
    signOutSupabase,
  } = useEduConnect();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderContent = (isMobile: boolean) => {
    const collapsed = isMobile ? false : sidebarCollapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        <div>
          {/* Brand Header */}
          <div
            className={cn(
              "flex h-16 items-center border-b border-slate-200 dark:border-slate-800 px-4",
              collapsed ? "justify-center" : "justify-between"
            )}
          >
            <button
              type="button"
              onClick={() => setActivePage("dashboard")}
              className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg cursor-pointer"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
                <BarChart3 className="h-4 w-4" />
              </div>
              {!collapsed && (
                <span className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap">
                  EduConnect
                </span>
              )}
            </button>

            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              !collapsed && (
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(true)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )
            )}
          </div>

          {collapsed && !isMobile && (
            <div className="flex justify-center pt-3">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Primary Navigation */}
          <nav className="space-y-1 p-3" aria-label="Main Navigation">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer whitespace-nowrap",
                    collapsed && "justify-center px-2",
                    isActive
                      ? "bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-[#2563EB] dark:text-blue-400"
                        : "text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200"
                    )}
                  />
                  {!collapsed && (
                    <span className="flex-1 text-left truncate">
                      {item.label}
                    </span>
                  )}
                  {!collapsed && item.id === "notifications" && unreadCount > 0 && (
                    <span className="font-mono-num text-xs font-medium text-[#2563EB] dark:text-blue-400">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Links */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-1">
          <button
            type="button"
            onClick={() => setActivePage("settings")}
            title={collapsed ? "Settings" : undefined}
            className={cn(
              "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer whitespace-nowrap",
              collapsed && "justify-center px-2",
              activePage === "settings"
                ? "bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
            )}
          >
            <Settings className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200" />
            {!collapsed && <span>Settings</span>}
          </button>

          <button
            type="button"
            onClick={() => void signOutSupabase()}
            title={collapsed ? "Logout" : undefined}
            className={cn(
              "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer whitespace-nowrap",
              collapsed && "justify-center px-2"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-red-600 dark:text-slate-500 dark:group-hover:text-red-400" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-[width] duration-200 ease-out",
          sidebarCollapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 shadow-xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

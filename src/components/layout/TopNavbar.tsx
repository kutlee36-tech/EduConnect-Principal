import React, { useMemo, useState } from "react";
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserCheck,
} from "lucide-react";
import { useEduConnect } from "@/src/lib/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import type { NavPage, UserRole } from "@/src/types/educonnect";

export function TopNavbar() {
  const {
    schools,
    selectedSchool,
    setSelectedSchoolId,
    notifications,
    markNotificationRead,
    setActivePage,
    darkMode,
    setDarkMode,
    setMobileMenuOpen,
    userRole,
    setUserRole,
    principalProfile,
    signOutSupabase,
    learners,
    teachers,
  } = useEduConnect();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matchedLearners = learners
      .filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.className.toLowerCase().includes(q) ||
          l.parentName.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((l) => ({
        id: l.id,
        title: l.name,
        subtitle: `${l.className} · Guardian: ${l.parentName}`,
        page: "learners" as NavPage,
      }));
    const matchedTeachers = teachers
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((t) => ({
        id: t.id,
        title: t.name,
        subtitle: `${t.subject} · ${t.email}`,
        page: "teachers" as NavPage,
      }));
    return [...matchedLearners, ...matchedTeachers];
  }, [searchQuery, learners, teachers]);

  const handleRoleSwitch = (role: UserRole) => {
    setUserRole(role);
    if (role === "Principal") setActivePage("dashboard");
    if (role === "Teacher") setActivePage("attendance");
    if (role === "Parent") setActivePage("parents");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
      {/* Left: Mobile Menu + Search */}
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
            placeholder="Search learners, teachers, or classes..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
          />

          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-11 z-50 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              {searchResults.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No matches found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={() => {
                      setActivePage(item.page);
                      setSearchQuery("");
                    }}
                    className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: School Selector, Theme Toggle, Notifications, User Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* School Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="hidden md:inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Building2 className="h-4 w-4 text-[#2563EB]" />
              <span className="max-w-[170px] truncate">{selectedSchool.name}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Switch Campus</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {schools.map((school) => (
              <DropdownMenuItem
                key={school.id}
                onClick={() => setSelectedSchoolId(school.id)}
                className="flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <span className="font-medium">{school.name}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {school.type} · {school.city}
                  </span>
                </div>
                {school.id === selectedSchool.id && (
                  <Check className="h-4 w-4 text-[#2563EB]" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Dark Mode Toggle */}
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          title={darkMode ? "Light mode" : "Dark mode"}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notification Bell */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="font-mono-num absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Notifications
              </span>
              <button
                type="button"
                onClick={() => setActivePage("notifications")}
                className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            <DropdownMenuSeparator />
            {notifications.slice(0, 4).map((item) => (
              <DropdownMenuItem
                key={item.id}
                onClick={() => {
                  markNotificationRead(item.id);
                  setActivePage("notifications");
                }}
                className="flex flex-col items-start gap-0.5 py-2.5"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={
                      item.read
                        ? "text-sm font-medium text-slate-600 dark:text-slate-300"
                        : "text-sm font-semibold text-slate-900 dark:text-white"
                    }
                  >
                    {item.title}
                  </span>
                  {!item.read && (
                    <span className="text-[11px] font-medium text-[#2563EB]">
                      New
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {item.timestamp}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Profile Avatar & Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <div className="relative h-7 w-7 overflow-hidden rounded-md bg-blue-600 text-xs font-semibold text-white flex items-center justify-center shrink-0">
                <img
                  src="/src/assets/images/avatar_principal_1796030980786.jpg"
                  alt="Principal Khumalo"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="hidden sm:flex flex-col items-start text-left">
                <span className="text-xs font-semibold leading-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {principalProfile?.full_name || "Dr. N. Khumalo"}
                </span>
                <span className="text-[11px] leading-tight text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {principalProfile?.role || userRole}
                </span>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {principalProfile?.full_name || "Dr. N. Khumalo"}
                </span>
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  {principalProfile?.email || "principal@oakridge.ac.za"}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Workspace View</DropdownMenuLabel>
            {(["Principal", "Teacher", "Parent"] as UserRole[]).map((role) => (
              <DropdownMenuItem
                key={role}
                onClick={() => handleRoleSwitch(role)}
                className="justify-between"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-slate-400" />
                  {role} View
                </span>
                {userRole === role && (
                  <Check className="h-4 w-4 text-[#2563EB]" />
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setActivePage("settings")}>
              <Settings className="h-4 w-4 text-slate-400" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => void signOutSupabase()}
              className="text-red-600 focus:text-red-600 dark:text-red-400"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

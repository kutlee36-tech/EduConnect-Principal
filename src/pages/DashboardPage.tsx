import React from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Bell,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  RefreshCw,
  Send,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { WEEKLY_ATTENDANCE_DATA } from "@/src/data/mockData";
import { useEduConnect } from "@/src/lib/store";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Skeleton } from "@/src/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

export function DashboardPage() {
  const {
    selectedSchool,
    learners,
    notifications,
    activities,
    markNotificationRead,
    setActivePage,
    isLoadingView,
    triggerLoadingPreview,
    darkMode,
  } = useEduConnect();

  const stats = [
    {
      label: "Total Learners",
      value: selectedSchool.learnerCount.toLocaleString(),
      trend: "+12%",
      note: "vs last term",
      icon: GraduationCap,
      colorClass: "text-[#2563EB] bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400",
    },
    {
      label: "Total Teachers",
      value: selectedSchool.teacherCount.toString(),
      trend: "+4%",
      note: "active faculty",
      icon: Users,
      colorClass: "text-[#0F172A] bg-slate-100 dark:bg-slate-800 dark:text-slate-200",
    },
    {
      label: "Attendance Rate",
      value: `${selectedSchool.attendanceRate}%`,
      trend: "+2%",
      note: "weekly average",
      icon: CalendarCheck,
      colorClass: "text-[#10B981] bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      label: "Academic Average",
      value: `${selectedSchool.academicAverage}%`,
      trend: "+6%",
      note: "all grades",
      icon: Award,
      colorClass: "text-[#2563EB] bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400",
    },
  ];

  const atRiskLearners = learners.filter((l) => l.academicAverage < 50);

  const activityIcon = (type: string) => {
    switch (type) {
      case "attendance":
        return <ClipboardCheck className="h-4 w-4 text-[#10B981]" />;
      case "marks":
        return <FileSpreadsheet className="h-4 w-4 text-[#2563EB]" />;
      case "notification":
        return <Send className="h-4 w-4 text-[#2563EB]" />;
      default:
        return <CheckCircle2 className="h-4 w-4 text-[#10B981]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Good Morning, Principal
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Welcome back to EduConnect · {selectedSchool.name}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={triggerLoadingPreview}
            aria-label="Refresh dashboard"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setActivePage("reports")}>
            Generate Reports
          </Button>
        </div>
      </div>

      {/* Top 4 Analytics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoadingView
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-5">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-9 w-9 rounded-lg" />
                </div>
                <Skeleton className="mt-4 h-8 w-24" />
                <Skeleton className="mt-2 h-3.5 w-32" />
              </Card>
            ))
          : stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card
                  key={stat.label}
                  className="p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </span>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.colorClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-mono-num text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                      {stat.value}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#10B981]">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      {stat.trend}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    {stat.note}
                  </p>
                </Card>
              );
            })}
      </div>

      {/* Main Content Grid: Weekly Attendance Chart + Recent Notifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Section: Weekly Attendance Overview */}
        <Card className="lg:col-span-7 xl:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle>Weekly Attendance Overview</CardTitle>
              <CardDescription>
                Daily school-wide learner attendance percentage (Mon – Fri)
              </CardDescription>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 shrink-0">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#10B981]" />
                94%+ Target Met
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#2563EB]" />
                Standard Range
              </span>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            {isLoadingView ? (
              <Skeleton className="h-[290px] w-full rounded-lg" />
            ) : (
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={WEEKLY_ATTENDANCE_DATA}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                    barSize={42}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={darkMode ? "#1E293B" : "#E2E8F0"}
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: darkMode ? "#94A3B8" : "#64748B",
                        fontSize: 12,
                      }}
                    />
                    <YAxis
                      domain={[80, 100]}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `${val}%`}
                      tick={{
                        fill: darkMode ? "#94A3B8" : "#64748B",
                        fontSize: 12,
                      }}
                    />
                    <Tooltip
                      cursor={{
                        fill: darkMode
                          ? "rgba(30, 41, 59, 0.5)"
                          : "rgba(241, 245, 249, 0.8)",
                      }}
                      contentStyle={{
                        backgroundColor: darkMode ? "#0F172A" : "#FFFFFF",
                        borderColor: darkMode ? "#1E293B" : "#E2E8F0",
                        borderRadius: "0.75rem",
                        color: darkMode ? "#F8FAFC" : "#0F172A",
                        fontSize: "13px",
                        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.12)",
                      }}
                      formatter={(value) => [`${value}%`, "Attendance"]}
                    />
                    <Bar dataKey="rate" radius={[6, 6, 0, 0]}>
                      {WEEKLY_ATTENDANCE_DATA.map((entry) => (
                        <Cell
                          key={entry.day}
                          fill={entry.rate >= 94 ? "#10B981" : "#2563EB"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Section: Recent Notifications */}
        <Card className="lg:col-span-5 xl:col-span-4 flex flex-col justify-between">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle>Recent Notifications</CardTitle>
              <CardDescription>School-wide updates and alerts</CardDescription>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("notifications")}
              className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap cursor-pointer"
            >
              View all
            </button>
          </CardHeader>
          <CardContent className="flex-1 divide-y divide-slate-100 dark:divide-slate-800 pt-0">
            {isLoadingView ? (
              <div className="space-y-3 py-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : (
              notifications.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(item.id);
                    setActivePage("notifications");
                  }}
                  className="flex w-full items-start gap-3 py-3.5 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-lg px-2 -mx-2 cursor-pointer"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Bell className="h-4 w-4 text-[#2563EB]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </p>
                      {!item.read && (
                        <span className="text-[11px] font-semibold text-[#2563EB] shrink-0">
                          Unread
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {item.category} · {item.timestamp}
                    </p>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: At-Risk Learners Table & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* At-Risk Learners Table */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>At-Risk Learners</CardTitle>
              <CardDescription>
                Learners requiring academic or attendance intervention (&lt; 50% average highlighted)
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActivePage("learners")}
            >
              Manage Learners
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingView ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : atRiskLearners.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No learners are currently below the 50% academic threshold.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead className="text-right">Attendance</TableHead>
                    <TableHead className="text-right">Average</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {atRiskLearners.map((learner) => {
                    const isBelow50 = learner.academicAverage < 50;
                    return (
                      <TableRow
                        key={learner.id}
                        className="cursor-pointer"
                        onClick={() => setActivePage("learners")}
                      >
                        <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                          {learner.name}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300">
                          {learner.className}
                        </TableCell>
                        <TableCell className="text-right font-mono-num text-slate-700 dark:text-slate-300">
                          {learner.attendanceRate}%
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={`inline-flex items-center justify-end gap-1.5 font-mono-num font-semibold ${
                              isBelow50
                                ? "text-red-600 dark:text-red-400"
                                : "text-slate-900 dark:text-slate-100"
                            }`}
                          >
                            {isBelow50 && (
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            )}
                            {learner.academicAverage}%
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity Timeline */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest faculty submissions and parent communications
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingView ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <ol className="relative space-y-5 border-l border-slate-200 pl-5 dark:border-slate-800 ml-2">
                {activities.slice(0, 5).map((item) => (
                  <li key={item.id} className="relative">
                    <span className="absolute -left-[33px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                      {activityIcon(item.type)}
                    </span>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <span className="font-mono-num text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.actor}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

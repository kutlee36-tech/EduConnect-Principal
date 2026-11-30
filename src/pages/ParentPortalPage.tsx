import React, { useState } from "react";
import {
  Award,
  Bell,
  CalendarCheck,
  Download,
  FileText,
  Mail,
  Phone,
  ClipboardList,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { useEduConnect } from "@/src/lib/store";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

import { INITIAL_LEARNERS } from "@/src/data/mockData";

export function ParentPortalPage() {
  const { learners, notifications, getReportForLearner, darkMode } =
    useEduConnect();

  const availableLearners = learners.length > 0 ? learners : INITIAL_LEARNERS;

  const [selectedLearnerId, setSelectedLearnerId] = useState(
    availableLearners.find((l) => l.name === "Amahle Dlamini")?.id ??
      availableLearners[0].id
  );

  const selectedLearner =
    availableLearners.find((l) => l.id === selectedLearnerId) ??
    availableLearners[0];

  const report = getReportForLearner(selectedLearner.id, "Term 4 · 2026");

  const totalAssessments = report.subjects.reduce(
    (sum, s) => sum + s.assessmentsCount,
    0
  );

  const recentReports = [
    {
      id: "rep-t4",
      title: "Term 4 Progress Report",
      date: "30 Nov 2026",
      average: report.overallAverage,
    },
    {
      id: "rep-t3",
      title: "Term 3 Academic Statement",
      date: "25 Sep 2026",
      average: Math.max(35, report.overallAverage - 2),
    },
    {
      id: "rep-t2",
      title: "Mid-Year Examination Summary",
      date: "19 Jun 2026",
      average: Math.max(35, report.overallAverage - 4),
    },
  ];

  const handleDownloadReport = (title: string) => {
    const content = [
      `EduConnect Academic Report - ${title}`,
      `Learner: ${selectedLearner.name} (${selectedLearner.studentNumber})`,
      `Class: ${selectedLearner.className}`,
      `Parent/Guardian: ${selectedLearner.parentName}`,
      `Attendance: ${selectedLearner.attendanceRate}%`,
      `Overall Average: ${report.overallAverage}%`,
      "",
      "Subject Breakdown:",
      ...report.subjects.map(
        (s) => `- ${s.subject}: ${s.mark}% (Class Avg: ${s.classAverage}%)`
      ),
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedLearner.name.toLowerCase().replace(/\s+/g, "-")}-${title
      .toLowerCase()
      .replace(/\s+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${title} for ${selectedLearner.name}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Parent Portal &amp; Guardians
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Guardian view of learner attendance, subject progress, and school reports
          </p>
        </div>

        <div className="w-full sm:w-64">
          <Select
            value={selectedLearnerId}
            onValueChange={setSelectedLearnerId}
          >
            <SelectTrigger aria-label="Select learner profile">
              <SelectValue placeholder="Select learner" />
            </SelectTrigger>
            <SelectContent>
              {learners.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name} ({l.className})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="portal">
        <TabsList>
          <TabsTrigger value="portal">Parent Portal Dashboard</TabsTrigger>
          <TabsTrigger value="directory">Parent Directory</TabsTrigger>
        </TabsList>

        <TabsContent value="portal" className="space-y-6">
          {/* Student Profile Card + 3 Key Metrics */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-5 p-5 flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 flex items-center justify-center">
                {selectedLearner.avatarUrl ? (
                  <img
                    src={selectedLearner.avatarUrl}
                    alt={selectedLearner.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-display text-lg font-bold text-[#2563EB]">
                    {selectedLearner.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-white truncate">
                  {selectedLearner.name}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedLearner.className} · {selectedLearner.studentNumber}
                </p>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 truncate">
                  Guardian: {selectedLearner.parentName} · {selectedLearner.phone}
                </p>
              </div>
            </Card>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Attendance Percentage
                  </span>
                  <CalendarCheck className="h-4 w-4 text-[#10B981]" />
                </div>
                <p className="mt-3 font-mono-num text-2xl font-bold text-[#0F172A] dark:text-white">
                  {selectedLearner.attendanceRate}%
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  Term 4 presence rate
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Subject Average
                  </span>
                  <Award className="h-4 w-4 text-[#2563EB]" />
                </div>
                <p
                  className={`mt-3 font-mono-num text-2xl font-bold ${
                    report.overallAverage < 50
                      ? "text-red-600 dark:text-red-400"
                      : "text-[#0F172A] dark:text-white"
                  }`}
                >
                  {report.overallAverage}%
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  Weighted term mark
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Assessment Count
                  </span>
                  <ClipboardList className="h-4 w-4 text-[#2563EB]" />
                </div>
                <p className="mt-3 font-mono-num text-2xl font-bold text-[#0F172A] dark:text-white">
                  {totalAssessments}
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  Graded this term
                </p>
              </Card>
            </div>
          </div>

          {/* Subject Performance Table + Visual Comparison */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7 overflow-hidden">
              <CardHeader>
                <CardTitle>Subject Performance</CardTitle>
                <CardDescription>
                  Individual subject marks compared to class benchmarks
                </CardDescription>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead className="text-right">Learner Mark</TableHead>
                    <TableHead className="text-right">Class Avg</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.subjects.map((sub) => (
                    <TableRow key={sub.subject}>
                      <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                        {sub.subject}
                      </TableCell>
                      <TableCell className="text-slate-500 dark:text-slate-400">
                        {sub.teacher}
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono-num font-semibold ${
                          sub.mark < 50
                            ? "text-red-600 dark:text-red-400"
                            : "text-[#0F172A] dark:text-white"
                        }`}
                      >
                        {sub.mark}%
                      </TableCell>
                      <TableCell className="text-right font-mono-num text-slate-500 dark:text-slate-400">
                        {sub.classAverage}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Performance vs Class Average</CardTitle>
                <CardDescription>
                  Blue: Learner · Green: Class Average
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={report.subjects.map((s) => ({
                        name: s.subject.split(" ")[0],
                        mark: s.mark,
                        average: s.classAverage,
                      }))}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={darkMode ? "#1E293B" : "#E2E8F0"}
                      />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: darkMode ? "#94A3B8" : "#64748B",
                          fontSize: 12,
                        }}
                      />
                      <YAxis
                        domain={[0, 100]}
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: darkMode ? "#94A3B8" : "#64748B",
                          fontSize: 12,
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: darkMode ? "#0F172A" : "#FFFFFF",
                          borderColor: darkMode ? "#1E293B" : "#E2E8F0",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="mark" name="Learner" fill="#2563EB" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="average" name="Class Avg" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notifications Center + Recent Reports */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Notifications Center</CardTitle>
                <CardDescription>
                  Direct alerts sent to {selectedLearner.parentName}
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 pt-0">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n.id} className="flex items-start gap-3 py-3.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                      <Bell className="h-4 w-4 text-[#2563EB]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {n.description}
                      </p>
                      <span className="mt-1 block text-[11px] text-slate-400 dark:text-slate-500">
                        {n.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Recent Reports</CardTitle>
                <CardDescription>
                  Official term report statements for {selectedLearner.name}
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 pt-0">
                {recentReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {rep.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Published {rep.date} · Overall {rep.average}%
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadReport(rep.title)}
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Report
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="directory">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guardian Name</TableHead>
                  <TableHead>Learner</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {learners.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                      {l.parentName}
                    </TableCell>
                    <TableCell>{l.name}</TableCell>
                    <TableCell>{l.className}</TableCell>
                    <TableCell className="text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" />
                        {l.parentEmail}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono-num text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {l.phone}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          toast.success(
                            `Notification email drafted to ${l.parentName} (${l.parentEmail}).`
                          )
                        }
                      >
                        Message
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

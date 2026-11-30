import React, { useState } from "react";
import {
  Award,
  CalendarCheck,
  Download,
  FileText,
  Mail,
  Printer,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";

import { INITIAL_LEARNERS } from "@/src/data/mockData";

const TERMS = ["Term 4 · 2026", "Term 3 · 2026", "Term 2 · 2026", "Term 1 · 2026"];

export function ReportsPage() {
  const {
    learners,
    selectedSchool,
    getReportForLearner,
    addActivity,
    addNotification,
    darkMode,
  } = useEduConnect();

  const availableLearners = learners.length > 0 ? learners : INITIAL_LEARNERS;

  const [selectedLearnerId, setSelectedLearnerId] = useState(
    availableLearners.find((l) => l.name === "Amahle Dlamini")?.id ??
      availableLearners[0].id
  );
  const [selectedTerm, setSelectedTerm] = useState(TERMS[0]);
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  const learner =
    availableLearners.find((l) => l.id === selectedLearnerId) ??
    availableLearners[0];
  const report = getReportForLearner(learner.id, selectedTerm);

  const handleDownloadPdf = () => {
    toast.success(
      `Generating PDF report for ${learner.name} (${selectedTerm}).`
    );
    window.print();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = () => {
    addActivity({
      title: `Report emailed to ${learner.parentName}`,
      actor: `${learner.name} · ${selectedTerm}`,
      type: "report",
    });
    addNotification({
      title: `Report card dispatched to ${learner.parentName}`,
      description: `${selectedTerm} academic statement sent to ${learner.parentEmail}.`,
      category: "Reports",
    });
    toast.success(`Report sent to ${learner.parentEmail}.`);
    setEmailModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Academic Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Generate, inspect, print, and dispatch learner term report cards
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Print Report
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEmailModalOpen(true)}
          >
            <Mail className="h-4 w-4" />
            Email Parent
          </Button>
          <Button size="sm" onClick={handleDownloadPdf}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Report Selector Bar */}
      <Card className="p-4 no-print">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Select Learner
            </label>
            <Select
              value={selectedLearnerId}
              onValueChange={setSelectedLearnerId}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {learners.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.name} — {l.className}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Reporting Period
            </label>
            <Select value={selectedTerm} onValueChange={setSelectedTerm}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TERMS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Official Report Summary Header & Top KPIs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Learner &amp; Campus
            </span>
            <FileText className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 font-display text-lg font-bold text-[#0F172A] dark:text-white">
            {report.learnerName}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {report.gradeClass} · {selectedSchool.name}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Overall Average
            </span>
            <Award className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p
            className={`mt-2 font-mono-num text-3xl font-bold ${
              report.overallAverage < 50
                ? "text-red-600 dark:text-red-400"
                : "text-[#0F172A] dark:text-white"
            }`}
          >
            {report.overallAverage}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {report.term} · Generated {report.generatedAt}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Attendance %
            </span>
            <CalendarCheck className="h-4 w-4 text-[#10B981]" />
          </div>
          <p className="mt-2 font-mono-num text-3xl font-bold text-[#10B981]">
            {report.attendanceRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Guardian: {learner.parentName}
          </p>
        </Card>
      </div>

      {/* Subject Performance Chart & Breakdown Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Subject Performance</CardTitle>
            <CardDescription>
              Percentage attainment across enrolled subjects
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.subjects.map((s) => ({
                    name: s.subject.split(" ")[0],
                    mark: s.mark,
                  }))}
                  margin={{ top: 8, right: 10, left: -18, bottom: 0 }}
                  barSize={36}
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
                    formatter={(val) => [`${val}%`, "Subject Mark"]}
                  />
                  <Bar dataKey="mark" radius={[6, 6, 0, 0]}>
                    {report.subjects.map((s) => (
                      <Cell
                        key={s.subject}
                        fill={
                          s.mark < 50
                            ? "#DC2626"
                            : s.mark >= 75
                              ? "#10B981"
                              : "#2563EB"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7 overflow-hidden">
          <CardHeader>
            <CardTitle>Detailed Subject Transcript</CardTitle>
            <CardDescription>
              Educator remarks and term benchmark comparisons
            </CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead className="text-right">Mark</TableHead>
                <TableHead className="text-right">Class Avg</TableHead>
                <TableHead>Educator Remark</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.subjects.map((s) => (
                <TableRow key={s.subject}>
                  <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                    {s.subject}
                  </TableCell>
                  <TableCell
                    className={`text-right font-mono-num font-semibold ${
                      s.mark < 50
                        ? "text-red-600 dark:text-red-400"
                        : "text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {s.mark}%
                  </TableCell>
                  <TableCell className="text-right font-mono-num text-slate-500 dark:text-slate-400">
                    {s.classAverage}%
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 dark:text-slate-300 max-w-xs">
                    {s.comment}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      {/* Email Parent Dialog */}
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Academic Report to Parent</DialogTitle>
            <DialogDescription>
              Send {selectedTerm} report card for {learner.name} directly to their registered guardian.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-950">
            <p>
              <span className="text-slate-500 dark:text-slate-400">Recipient:</span>{" "}
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {learner.parentName} ({learner.parentEmail})
              </span>
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Summary:</span>{" "}
              Overall Average {report.overallAverage}% · Attendance {report.attendanceRate}%
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendEmail}>
              <Mail className="h-4 w-4" />
              Send Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

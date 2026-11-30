import React, { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCheck, Clock, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";
import { useEduConnect } from "@/src/lib/store";
import type { AttendanceStatus } from "@/src/types/educonnect";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Input } from "@/src/components/ui/input";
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

const GRADES = ["Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

export function AttendancePage() {
  const { learners, classes, attendanceRecords, saveAttendanceBatch } =
    useEduConnect();

  const [selectedGrade, setSelectedGrade] = useState("Grade 8");
  const availableClasses = useMemo(
    () => classes.filter((c) => c.grade === selectedGrade),
    [classes, selectedGrade]
  );
  const [selectedClass, setSelectedClass] = useState("Grade 8A");
  const [selectedDate, setSelectedDate] = useState("2026-11-30");

  useEffect(() => {
    if (
      availableClasses.length > 0 &&
      !availableClasses.some((c) => c.name === selectedClass)
    ) {
      setSelectedClass(availableClasses[0].name);
    }
  }, [availableClasses, selectedClass]);

  const classLearners = useMemo(() => {
    const matched = learners.filter((l) => l.className === selectedClass);
    return matched.length > 0
      ? matched
      : learners.filter((l) => l.grade === selectedGrade);
  }, [learners, selectedClass, selectedGrade]);

  const batchKey = `${selectedClass}_${selectedDate}`;
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    const saved = attendanceRecords[batchKey];
    if (saved) {
      setStatuses(saved);
    } else {
      const defaults: Record<string, AttendanceStatus> = {};
      classLearners.forEach((l) => {
        defaults[l.id] = l.status === "At Risk" ? "absent" : "present";
      });
      setStatuses(defaults);
    }
  }, [batchKey, attendanceRecords, classLearners]);

  const setLearnerStatus = (learnerId: string, status: AttendanceStatus) => {
    setStatuses((prev) => ({ ...prev, [learnerId]: status }));
  };

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    classLearners.forEach((l) => {
      next[l.id] = "present";
    });
    setStatuses(next);
    toast.info(`Marked all ${classLearners.length} learners present.`);
  };

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    classLearners.forEach((l) => {
      const s = statuses[l.id] ?? "present";
      if (s === "present") present += 1;
      else if (s === "absent") absent += 1;
      else late += 1;
    });
    return { present, absent, late };
  }, [classLearners, statuses]);

  const handleSave = () => {
    saveAttendanceBatch(batchKey, statuses, `${selectedClass} (${selectedDate})`);
    toast.success(`Attendance saved for ${selectedClass} on ${selectedDate}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Daily Attendance
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Record daily learner attendance by grade, class, and date
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={markAllPresent}>
          <CheckCheck className="h-4 w-4 text-[#10B981]" />
          Mark All Present
        </Button>
      </div>

      {/* Selector Controls */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Grade
            </label>
            <Select value={selectedGrade} onValueChange={setSelectedGrade}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GRADES.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Class
            </label>
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableClasses.map((c) => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Date
            </label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="font-mono-num"
            />
          </div>
        </div>
      </Card>

      {/* Attendance Table */}
      <Card className="overflow-hidden">
        {classLearners.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center px-4">
            <CalendarCheck className="h-8 w-8 text-slate-400" />
            <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              No learners assigned to {selectedClass}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Select another class or enroll learners from Learner Management.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Learner Name</TableHead>
                <TableHead className="text-center w-28">Present</TableHead>
                <TableHead className="text-center w-28">Absent</TableHead>
                <TableHead className="text-center w-28">Late</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classLearners.map((learner) => {
                const current = statuses[learner.id] ?? "present";
                return (
                  <TableRow key={learner.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {learner.name}
                        </span>
                        <span className="font-mono-num text-xs text-slate-400 dark:text-slate-500">
                          {learner.studentNumber} · {learner.className}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <Checkbox
                          checked={current === "present"}
                          onCheckedChange={() =>
                            setLearnerStatus(learner.id, "present")
                          }
                          aria-label={`Mark ${learner.name} present`}
                          className="data-[state=checked]:border-[#10B981] data-[state=checked]:bg-[#10B981]"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <Checkbox
                          checked={current === "absent"}
                          onCheckedChange={() =>
                            setLearnerStatus(learner.id, "absent")
                          }
                          aria-label={`Mark ${learner.name} absent`}
                          className="data-[state=checked]:border-red-600 data-[state=checked]:bg-red-600"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <Checkbox
                          checked={current === "late"}
                          onCheckedChange={() =>
                            setLearnerStatus(learner.id, "late")
                          }
                          aria-label={`Mark ${learner.name} late`}
                          className="data-[state=checked]:border-amber-500 data-[state=checked]:bg-amber-500"
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Bottom Summary & Save Bar */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid grid-cols-3 gap-4 sm:flex sm:items-center sm:gap-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60 dark:text-emerald-400">
                <UserCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Present Count
                </p>
                <p className="font-mono-num text-lg font-bold text-[#0F172A] dark:text-white">
                  {counts.present}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
                <UserX className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Absent Count
                </p>
                <p className="font-mono-num text-lg font-bold text-[#0F172A] dark:text-white">
                  {counts.absent}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Late Count
                </p>
                <p className="font-mono-num text-lg font-bold text-[#0F172A] dark:text-white">
                  {counts.late}
                </p>
              </div>
            </div>
          </div>

          <Button onClick={handleSave} disabled={classLearners.length === 0}>
            Save Attendance
          </Button>
        </div>
      </Card>
    </div>
  );
}

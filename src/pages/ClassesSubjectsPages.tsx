import React, { useState } from "react";
import { BookOpen, Plus, School, Users } from "lucide-react";
import { toast } from "sonner";
import { useEduConnect } from "@/src/lib/store";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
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

export function ClassesPage() {
  const { classes, addClass, setActivePage } = useEduConnect();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    grade: "Grade 8",
    classTeacher: "Mr Sipho Mokoena",
    room: "Block A - 108",
    capacity: 36,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addClass({
      ...form,
      enrolled: 0,
      attendanceRate: 94,
    });
    toast.success(`Created class ${form.name}.`);
    setOpen(false);
    setForm({
      name: "",
      grade: "Grade 8",
      classTeacher: "Mr Sipho Mokoena",
      room: "Block A - 108",
      capacity: 36,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Classes &amp; Homerooms
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Classroom capacity, assigned homeroom teachers, and attendance benchmarks
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Class
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((cls) => (
          <Card key={cls.id} className="p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                  {cls.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cls.room} · {cls.classTeacher}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                <School className="h-4 w-4" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Enrolled</p>
                <p className="font-mono-num text-base font-semibold text-slate-900 dark:text-slate-100">
                  {cls.enrolled}/{cls.capacity}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Attendance</p>
                <p className="font-mono-num text-base font-semibold text-[#10B981]">
                  {cls.attendanceRate}%
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setActivePage("attendance")}
              >
                Take Attendance
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActivePage("learners")}
              >
                <Users className="h-3.5 w-3.5" />
                Roster
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Class</DialogTitle>
            <DialogDescription>
              Add a homeroom stream and assign a supervising educator.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Class Name
                </label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                  placeholder="e.g. Grade 10B"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Grade Level
                </label>
                <Input
                  value={form.grade}
                  onChange={(e) => setForm((s) => ({ ...s, grade: e.target.value }))}
                  placeholder="e.g. Grade 10"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Homeroom Teacher
              </label>
              <Input
                value={form.classTeacher}
                onChange={(e) =>
                  setForm((s) => ({ ...s, classTeacher: e.target.value }))
                }
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Room
                </label>
                <Input
                  value={form.room}
                  onChange={(e) => setForm((s) => ({ ...s, room: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Capacity
                </label>
                <Input
                  type="number"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, capacity: Number(e.target.value) || 35 }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Class</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SubjectsPage() {
  const { subjects, addSubject, setActivePage } = useEduConnect();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    code: "",
    name: "",
    department: "Mathematics & Sciences",
    leadTeacher: "Mr Sipho Mokoena",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    addSubject({
      ...form,
      grades: ["Grade 8", "Grade 9", "Grade 10"],
      averageMark: 76,
    });
    toast.success(`Added subject ${form.name}.`);
    setOpen(false);
    setForm({
      code: "",
      name: "",
      department: "Mathematics & Sciences",
      leadTeacher: "Mr Sipho Mokoena",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Subjects &amp; Curriculum
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Academic departments, subject leads, and school-wide performance averages
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Subject
        </Button>
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Subject Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Lead Teacher</TableHead>
              <TableHead>Grades</TableHead>
              <TableHead className="text-right">Average</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subjects.map((sub) => (
              <TableRow key={sub.id}>
                <TableCell className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                  {sub.code}
                </TableCell>
                <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                  <span className="inline-flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#2563EB]" />
                    {sub.name}
                  </span>
                </TableCell>
                <TableCell>{sub.department}</TableCell>
                <TableCell>{sub.leadTeacher}</TableCell>
                <TableCell className="text-xs text-slate-500 dark:text-slate-400">
                  {sub.grades.join(", ")}
                </TableCell>
                <TableCell className="text-right font-mono-num font-semibold text-[#10B981]">
                  {sub.averageMark}%
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActivePage("marks")}
                  >
                    Enter Marks
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Curriculum Subject</DialogTitle>
            <DialogDescription>
              Register a new subject into the school curriculum.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Subject Code
                </label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm((s) => ({ ...s, code: e.target.value }))}
                  placeholder="e.g. HIS-104"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Subject Name
                </label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                  placeholder="e.g. History"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Department
              </label>
              <Input
                value={form.department}
                onChange={(e) =>
                  setForm((s) => ({ ...s, department: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Lead Teacher
              </label>
              <Input
                value={form.leadTeacher}
                onChange={(e) =>
                  setForm((s) => ({ ...s, leadTeacher: e.target.value }))
                }
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Subject</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

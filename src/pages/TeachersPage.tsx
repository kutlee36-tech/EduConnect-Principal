import React, { useState } from "react";
import { BookOpen, Edit3, Plus, School, UserMinus, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { useEduConnect } from "@/src/lib/store";
import type { Teacher } from "@/src/types/educonnect";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";

const ALL_SUBJECTS = [
  "Mathematics",
  "English Home Language",
  "Physical Sciences",
  "Life Sciences",
  "Accounting",
  "Geography",
  "History",
];

const ALL_GRADES = ["Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

export function TeachersPage() {
  const { teachers, subjects, classes, addTeacher, updateTeacher } =
    useEduConnect();

  const [assignTarget, setAssignTarget] = useState<Teacher | null>(null);
  const [editTarget, setEditTarget] = useState<Teacher | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [selectedGrades, setSelectedGrades] = useState<string[]>(["Grade 8"]);

  const [teacherForm, setTeacherForm] = useState({
    name: "",
    email: "",
    subject: "Mathematics",
    grade: "Grade 8",
    classesManaged: 3,
  });

  const activeTeachersCount = teachers.filter((t) => t.status === "Active").length;
  const totalClassesManaged = teachers.reduce(
    (sum, t) => sum + (t.status === "Active" ? t.classesManaged : 0),
    0
  );

  const openAssignModal = (teacher: Teacher) => {
    setAssignTarget(teacher);
    setSelectedSubject(teacher.subject);
    setSelectedGrades(teacher.grades);
  };

  const openEditModal = (teacher: Teacher) => {
    setEditTarget(teacher);
    setTeacherForm({
      name: teacher.name,
      email: teacher.email,
      subject: teacher.subject,
      grade: teacher.grades[0] ?? "Grade 8",
      classesManaged: teacher.classesManaged,
    });
  };

  const toggleGrade = (grade: string) => {
    setSelectedGrades((prev) =>
      prev.includes(grade) ? prev.filter((g) => g !== grade) : [...prev, grade]
    );
  };

  const handleSaveAssign = () => {
    if (!assignTarget) return;
    if (selectedGrades.length === 0) {
      toast.error("Select at least one grade.");
      return;
    }
    updateTeacher(assignTarget.id, {
      subject: selectedSubject,
      grades: selectedGrades,
    });
    toast.success(`Assigned ${selectedSubject} to ${assignTarget.name}.`);
    setAssignTarget(null);
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherForm.name.trim() || !teacherForm.email.trim()) return;
    if (editTarget) {
      updateTeacher(editTarget.id, {
        name: teacherForm.name,
        email: teacherForm.email,
        subject: teacherForm.subject,
        grades: [teacherForm.grade],
        classesManaged: teacherForm.classesManaged,
      });
      toast.success(`Updated ${teacherForm.name}.`);
      setEditTarget(null);
    } else {
      addTeacher({
        name: teacherForm.name,
        email: teacherForm.email,
        subject: teacherForm.subject,
        grades: [teacherForm.grade],
        classesManaged: teacherForm.classesManaged,
        status: "Active",
      });
      toast.success(`Added ${teacherForm.name} to faculty.`);
      setAddOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Teachers &amp; Faculty
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage teaching staff, subject allocations, and class assignments
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setTeacherForm({
              name: "",
              email: "",
              subject: "Mathematics",
              grade: "Grade 8",
              classesManaged: 2,
            });
            setAddOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Teacher
        </Button>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Teachers
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-mono-num text-2xl font-bold text-[#0F172A] dark:text-white">
            {teachers.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeTeachersCount} active · {teachers.length - activeTeachersCount} inactive
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Subjects Assigned
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60 dark:text-emerald-400">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-mono-num text-2xl font-bold text-[#0F172A] dark:text-white">
            {subjects.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across Junior &amp; Senior Phases
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Classes Managed
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <School className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-mono-num text-2xl font-bold text-[#0F172A] dark:text-white">
            {Math.max(classes.length, totalClassesManaged)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Active homeroom &amp; subject streams
          </p>
        </Card>
      </div>

      {/* Teacher Table */}
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teachers.map((teacher) => (
              <TableRow
                key={teacher.id}
                className={teacher.status === "Inactive" ? "opacity-60" : undefined}
              >
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {teacher.name}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      {teacher.status} · {teacher.classesManaged} classes
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-slate-600 dark:text-slate-300">
                  {teacher.email}
                </TableCell>
                <TableCell className="font-medium text-slate-800 dark:text-slate-200">
                  {teacher.subject}
                </TableCell>
                <TableCell className="text-slate-600 dark:text-slate-300">
                  {teacher.grades.join(", ")}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openAssignModal(teacher)}
                    >
                      Assign Subject
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditModal(teacher)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={
                        teacher.status === "Active"
                          ? "text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40"
                          : "text-[#10B981] hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                      }
                      onClick={() => {
                        const next =
                          teacher.status === "Active" ? "Inactive" : "Active";
                        updateTeacher(teacher.id, { status: next });
                        toast.success(
                          `${teacher.name} marked as ${next.toLowerCase()}.`
                        );
                      }}
                    >
                      {teacher.status === "Active" ? (
                        <>
                          <UserMinus className="h-3.5 w-3.5" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5" />
                          Activate
                        </>
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Assign Subject Dialog */}
      <Dialog
        open={!!assignTarget}
        onOpenChange={(o) => !o && setAssignTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Subject &amp; Grades</DialogTitle>
            <DialogDescription>
              Update curriculum allocation for {assignTarget?.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Primary Subject
              </label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_SUBJECTS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Assigned Grades
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_GRADES.map((grade) => {
                  const active = selectedGrades.includes(grade);
                  return (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => toggleGrade(grade)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {grade}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAssign}>Save Assignment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Teacher Dialog */}
      <Dialog
        open={addOpen || !!editTarget}
        onOpenChange={(o) => {
          if (!o) {
            setAddOpen(false);
            setEditTarget(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Teacher" : "Add Teacher"}
            </DialogTitle>
            <DialogDescription>
              Configure faculty profile and primary subject responsibility.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveTeacher} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Teacher Name
              </label>
              <Input
                value={teacherForm.name}
                onChange={(e) =>
                  setTeacherForm((s) => ({ ...s, name: e.target.value }))
                }
                placeholder="e.g. Mr Sipho Mokoena"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Email Address
              </label>
              <Input
                type="email"
                value={teacherForm.email}
                onChange={(e) =>
                  setTeacherForm((s) => ({ ...s, email: e.target.value }))
                }
                placeholder="name@educonnect.ac.za"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Subject
                </label>
                <Select
                  value={teacherForm.subject}
                  onValueChange={(v) =>
                    setTeacherForm((s) => ({ ...s, subject: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_SUBJECTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Primary Grade
                </label>
                <Select
                  value={teacherForm.grade}
                  onValueChange={(v) =>
                    setTeacherForm((s) => ({ ...s, grade: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_GRADES.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setAddOpen(false);
                  setEditTarget(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editTarget ? "Save Changes" : "Add Teacher"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

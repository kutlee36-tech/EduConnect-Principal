import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Download,
  Edit3,
  Eye,
  GraduationCap,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useEduConnect } from "@/src/lib/store";
import type { Learner, LearnerStatus } from "@/src/types/educonnect";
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

const GRADES = ["All", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];
const CLASSES = [
  "All",
  "Grade 8A",
  "Grade 8B",
  "Grade 9A",
  "Grade 9B",
  "Grade 10A",
  "Grade 11A",
  "Grade 12A",
];
const STATUSES: ("All" | LearnerStatus)[] = ["All", "Active", "At Risk", "Inactive"];

export function LearnersPage() {
  const { learners, addLearner, updateLearner, deleteLearner, importLearners } =
    useEduConnect();

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewLearner, setViewLearner] = useState<Learner | null>(null);
  const [editLearner, setEditLearner] = useState<Learner | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Learner | null>(null);

  const [formState, setFormState] = useState({
    name: "",
    grade: "Grade 8",
    className: "Grade 8A",
    parentName: "",
    parentEmail: "",
    phone: "",
    status: "Active" as LearnerStatus,
    attendanceRate: 92,
    academicAverage: 75,
  });

  const [csvText, setCsvText] = useState(
    "Naledi Moyo, Grade 8, Grade 8A, Thandi Moyo, +27 82 310 9944\nKagiso Tau, Grade 9, Grade 9A, Samuel Tau, +27 83 418 7721"
  );

  const filteredLearners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return learners.filter((l) => {
      const matchesSearch =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.parentName.toLowerCase().includes(q) ||
        l.studentNumber.toLowerCase().includes(q) ||
        l.className.toLowerCase().includes(q);
      const matchesGrade = gradeFilter === "All" || l.grade === gradeFilter;
      const matchesClass = classFilter === "All" || l.className === classFilter;
      const matchesStatus =
        statusFilter === "All" || l.status === statusFilter;
      return matchesSearch && matchesGrade && matchesClass && matchesStatus;
    });
  }, [learners, search, gradeFilter, classFilter, statusFilter]);

  const handleOpenAdd = () => {
    setFormState({
      name: "",
      grade: "Grade 8",
      className: "Grade 8A",
      parentName: "",
      parentEmail: "",
      phone: "",
      status: "Active",
      attendanceRate: 94,
      academicAverage: 78,
    });
    setAddOpen(true);
  };

  const handleOpenEdit = (learner: Learner) => {
    setFormState({
      name: learner.name,
      grade: learner.grade,
      className: learner.className,
      parentName: learner.parentName,
      parentEmail: learner.parentEmail,
      phone: learner.phone,
      status: learner.status,
      attendanceRate: learner.attendanceRate,
      academicAverage: learner.academicAverage,
    });
    setEditLearner(learner);
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.parentName.trim()) {
      toast.error("Please enter both learner and parent names.");
      return;
    }
    addLearner({
      ...formState,
      parentEmail:
        formState.parentEmail ||
        `${formState.parentName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
    });
    setAddOpen(false);
    toast.success(`${formState.name} added to ${formState.className}.`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLearner) return;
    updateLearner(editLearner.id, formState);
    toast.success(`Updated details for ${formState.name}.`);
    setEditLearner(null);
  };

  const handleImportSubmit = () => {
    const lines = csvText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      toast.error("Enter at least one learner row to import.");
      return;
    }
    const parsed = lines.map((line) => {
      const [name, grade, className, parentName, phone] = line
        .split(",")
        .map((s) => s.trim());
      return {
        name: name || "New Learner",
        grade: grade || "Grade 8",
        className: className || "Grade 8A",
        parentName: parentName || "Guardian",
        parentEmail: "guardian@example.com",
        phone: phone || "+27 82 000 0000",
        status: "Active" as LearnerStatus,
        attendanceRate: 95,
        academicAverage: 76,
      };
    });
    importLearners(parsed);
    setImportOpen(false);
    toast.success(`Imported ${parsed.length} learner records.`);
  };

  const handleExport = () => {
    const headers = [
      "Student Number",
      "Name",
      "Grade",
      "Class",
      "Parent",
      "Phone",
      "Status",
      "Attendance %",
      "Average %",
    ];
    const rows = filteredLearners.map((l) => [
      l.studentNumber,
      l.name,
      l.grade,
      l.className,
      l.parentName,
      l.phone,
      l.status,
      l.attendanceRate,
      l.academicAverage,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "educonnect-learners.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredLearners.length} learners to CSV.`);
  };

  const statusTextStyle = (status: LearnerStatus) => {
    if (status === "Active") return "text-[#10B981] font-medium";
    if (status === "At Risk") return "text-red-600 dark:text-red-400 font-medium";
    return "text-slate-500 dark:text-slate-400 font-medium";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Learner Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage learner profiles, guardian contacts, and academic standing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setImportOpen(true)}
          >
            <Upload className="h-4 w-4" />
            Import Learners
          </Button>
          <Button size="sm" onClick={handleOpenAdd}>
            <Plus className="h-4 w-4" />
            Add Learner
          </Button>
        </div>
      </div>

      {/* Filters & Search */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search learner..."
              className="pl-9"
            />
          </div>

          <div className="md:col-span-2">
            <Select value={gradeFilter} onValueChange={setGradeFilter}>
              <SelectTrigger aria-label="Filter by grade">
                <SelectValue placeholder="Grade" />
              </SelectTrigger>
              <SelectContent>
                {GRADES.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g === "All" ? "All Grades" : g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger aria-label="Filter by class">
                <SelectValue placeholder="Class" />
              </SelectTrigger>
              <SelectContent>
                {CLASSES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c === "All" ? "All Classes" : c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s === "All" ? "All Statuses" : s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Learners Table */}
      <Card className="overflow-hidden">
        {filteredLearners.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              No learners match your filters
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Adjust your search term or clear active filters to view all enrolled learners.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearch("");
                setGradeFilter("All");
                setClassFilter("All");
                setStatusFilter("All");
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Parent</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLearners.map((learner) => (
                <TableRow key={learner.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {learner.name}
                      </span>
                      <span className="font-mono-num text-xs text-slate-400 dark:text-slate-500">
                        {learner.studentNumber}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{learner.className}</TableCell>
                  <TableCell>{learner.parentName}</TableCell>
                  <TableCell className="font-mono-num text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {learner.phone}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center gap-1.5 text-xs ${statusTextStyle(learner.status)}`}>
                      {learner.status === "At Risk" && (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {learner.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewLearner(learner)}
                        aria-label={`View ${learner.name}`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">View</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEdit(learner)}
                        aria-label={`Edit ${learner.name}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40"
                        onClick={() => setDeleteTarget(learner)}
                        aria-label={`Delete ${learner.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* View Learner Dialog */}
      <Dialog open={!!viewLearner} onOpenChange={(o) => !o && setViewLearner(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewLearner?.name}</DialogTitle>
            <DialogDescription>
              {viewLearner?.studentNumber} · {viewLearner?.className}
            </DialogDescription>
          </DialogHeader>
          {viewLearner && (
            <div className="grid grid-cols-2 gap-4 py-2 text-sm">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Guardian</p>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {viewLearner.parentName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Contact Phone</p>
                <p className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
                  {viewLearner.phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Attendance Rate</p>
                <p className="font-mono-num text-lg font-semibold text-[#10B981]">
                  {viewLearner.attendanceRate}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Academic Average</p>
                <p
                  className={`font-mono-num text-lg font-semibold ${
                    viewLearner.academicAverage < 50
                      ? "text-red-600 dark:text-red-400"
                      : "text-[#2563EB]"
                  }`}
                >
                  {viewLearner.academicAverage}%
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewLearner(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Learner Dialog */}
      <Dialog
        open={addOpen || !!editLearner}
        onOpenChange={(o) => {
          if (!o) {
            setAddOpen(false);
            setEditLearner(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editLearner ? "Edit Learner" : "Add New Learner"}
            </DialogTitle>
            <DialogDescription>
              {editLearner
                ? "Update learner enrollment and parent contact details."
                : "Enroll a new learner into the school registry."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editLearner ? handleSaveEdit : handleSaveNew}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <Input
                value={formState.name}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, name: e.target.value }))
                }
                placeholder="e.g. Amahle Dlamini"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Grade
                </label>
                <Select
                  value={formState.grade}
                  onValueChange={(val) =>
                    setFormState((s) => ({
                      ...s,
                      grade: val,
                      className: `${val}A`,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.filter((g) => g !== "All").map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Class
                </label>
                <Select
                  value={formState.className}
                  onValueChange={(val) =>
                    setFormState((s) => ({ ...s, className: val }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASSES.filter((c) => c !== "All").map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Parent / Guardian Name
                </label>
                <Input
                  value={formState.parentName}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, parentName: e.target.value }))
                  }
                  placeholder="e.g. Bongani Dlamini"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Phone Number
                </label>
                <Input
                  value={formState.phone}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, phone: e.target.value }))
                  }
                  placeholder="+27 82 000 0000"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Status
              </label>
              <Select
                value={formState.status}
                onValueChange={(val) =>
                  setFormState((s) => ({
                    ...s,
                    status: val as LearnerStatus,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="At Risk">At Risk</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setAddOpen(false);
                  setEditLearner(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editLearner ? "Save Changes" : "Add Learner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Import Learners Dialog */}
      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Learners</DialogTitle>
            <DialogDescription>
              Paste comma-separated rows (Name, Grade, Class, Parent, Phone) to batch enroll learners.
            </DialogDescription>
          </DialogHeader>
          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleImportSubmit}>Import Learners</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Learner</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {deleteTarget?.name}
              </span>{" "}
              from {deleteTarget?.className}? This action updates the local roster.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteTarget) {
                  deleteLearner(deleteTarget.id);
                  toast.success(`Removed ${deleteTarget.name}.`);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete Learner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

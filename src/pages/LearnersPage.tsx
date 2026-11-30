import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Download,
  Edit3,
  Eye,
  GraduationCap,
  Loader2,
  LogIn,
  Plus,
  RefreshCw,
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
import { Skeleton } from "@/src/components/ui/skeleton";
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
  const {
    learners,
    learnersLoading,
    learnersError,
    refreshLearners,
    principalProfile,
    authChecked,
    supabaseConfigured,
    signInWithEmail,
    addLearner,
    updateLearner,
    deleteLearner,
    importLearners,
  } = useEduConnect();

  useEffect(() => {
    if (supabaseConfigured) {
      void refreshLearners();
    }
  }, [supabaseConfigured, refreshLearners]);

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewLearner, setViewLearner] = useState<Learner | null>(null);
  const [editLearner, setEditLearner] = useState<Learner | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Learner | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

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

  const needsAuth =
    supabaseConfigured && authChecked && !principalProfile && !learnersError;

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
    if (needsAuth) {
      setSignInOpen(true);
      return;
    }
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

  const handleSaveNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.parentName.trim()) {
      toast.error("Please enter both learner and parent names.");
      return;
    }
    setIsSubmitting(true);
    try {
      await addLearner({
        ...formState,
        parentEmail:
          formState.parentEmail ||
          `${formState.parentName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      });
      setAddOpen(false);
      toast.success(`${formState.name} added to ${formState.className}.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add learner."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLearner) return;
    setIsSubmitting(true);
    try {
      await updateLearner(editLearner.id, formState);
      toast.success(`Updated details for ${formState.name}.`);
      setEditLearner(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update learner."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImportSubmit = async () => {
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
    setIsSubmitting(true);
    try {
      await importLearners(parsed);
      setImportOpen(false);
      toast.success(`Imported ${parsed.length} learner records.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to import learners."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsSubmitting(true);
    try {
      await deleteLearner(deleteTarget.id);
      toast.success(`Removed ${deleteTarget.name}.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete learner."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrincipalSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);
    try {
      const { error } = await signInWithEmail(authEmail, authPassword);
      if (error) {
        setAuthError(error);
      } else {
        setSignInOpen(false);
        setAuthPassword("");
        toast.success("Signed in to principal profile.");
      }
    } finally {
      setIsSubmitting(false);
    }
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
            onClick={() => (needsAuth ? setSignInOpen(true) : setImportOpen(true))}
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
        {learnersLoading ? (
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
              {Array.from({ length: 6 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <Skeleton className="h-8 w-14" />
                      <Skeleton className="h-8 w-14" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : learnersError ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              Unable to load learners
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {learnersError}
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refreshLearners()}
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
              {!principalProfile && (
                <Button size="sm" onClick={() => setSignInOpen(true)}>
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              )}
            </div>
          </div>
        ) : needsAuth ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <LogIn className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              Principal sign-in required
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Sign in with your principal account to load and manage learners for your school.
            </p>
            <Button
              size="sm"
              className="mt-4"
              onClick={() => setSignInOpen(true)}
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </Button>
          </div>
        ) : filteredLearners.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              {learners.length === 0
                ? "No learners enrolled yet"
                : "No learners match your filters"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {learners.length === 0
                ? "Add your first learner or import a class roster to get started."
                : "Adjust your search term or clear active filters to view all enrolled learners."}
            </p>
            {learners.length === 0 ? (
              <Button size="sm" className="mt-4" onClick={handleOpenAdd}>
                <Plus className="h-4 w-4" />
                Add Learner
              </Button>
            ) : (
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
            )}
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
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs ${statusTextStyle(
                        learner.status
                      )}`}
                    >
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
      <Dialog
        open={!!viewLearner}
        onOpenChange={(o) => !o && setViewLearner(null)}
      >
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
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Guardian
                </p>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {viewLearner.parentName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Contact Phone
                </p>
                <p className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
                  {viewLearner.phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Attendance Rate
                </p>
                <p className="font-mono-num text-lg font-semibold text-[#10B981]">
                  {viewLearner.attendanceRate}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Academic Average
                </p>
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
          if (!o && !isSubmitting) {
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
                disabled={isSubmitting}
                onClick={() => {
                  setAddOpen(false);
                  setEditLearner(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {editLearner ? "Save Changes" : "Add Learner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Import Learners Dialog */}
      <Dialog
        open={importOpen}
        onOpenChange={(o) => !isSubmitting && setImportOpen(o)}
      >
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
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setImportOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleImportSubmit} disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Import Learners
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && !isSubmitting && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Learner</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {deleteTarget?.name}
              </span>{" "}
              from {deleteTarget?.className}? This action updates your school roster.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isSubmitting}
              onClick={handleConfirmDelete}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete Learner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Principal Sign-In Dialog */}
      <Dialog
        open={signInOpen}
        onOpenChange={(o) => !isSubmitting && setSignInOpen(o)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Principal Sign In</DialogTitle>
            <DialogDescription>
              Sign in with your EduConnect principal account to load your school&apos;s learners.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePrincipalSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Email
              </label>
              <Input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="principal@school.edu"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Password
              </label>
              <Input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>
            {authError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {authError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setSignInOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

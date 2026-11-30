import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  FileSpreadsheet,
  ScanLine,
  Upload,
} from "lucide-react";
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

const ASSESSMENTS = [
  "Mid-Term Assessment",
  "Term Project",
  "Practical Evaluation",
  "Final Examination",
];
const TERMS = ["Term 1", "Term 2", "Term 3", "Term 4"];

export function MarksPage() {
  const { subjects, learners, marksRecords, saveMarksBatch } = useEduConnect();

  const [selectedSubject, setSelectedSubject] = useState(
    subjects[0]?.name ?? "Mathematics"
  );
  const [selectedAssessment, setSelectedAssessment] = useState(ASSESSMENTS[0]);
  const [selectedTerm, setSelectedTerm] = useState("Term 4");

  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cohort = useMemo(() => learners.slice(0, 8), [learners]);
  const batchKey = `${selectedSubject}_${selectedAssessment}_${selectedTerm}`;

  const [marks, setMarks] = useState<Record<string, number>>({});

  useEffect(() => {
    const saved = marksRecords[batchKey];
    if (saved) {
      setMarks(saved);
    } else {
      const defaults: Record<string, number> = {};
      cohort.forEach((l) => {
        defaults[l.id] = l.academicAverage;
      });
      setMarks(defaults);
    }
  }, [batchKey, marksRecords, cohort]);

  const handleMarkChange = (learnerId: string, raw: string) => {
    const parsed = Math.max(0, Math.min(100, Number(raw) || 0));
    setMarks((prev) => ({ ...prev, [learnerId]: parsed }));
  };

  const classAverage = useMemo(() => {
    if (cohort.length === 0) return 0;
    const total = cohort.reduce((acc, l) => acc + (marks[l.id] ?? 0), 0);
    return Math.round(total / cohort.length);
  }, [cohort, marks]);

  const handleSaveMarks = () => {
    saveMarksBatch(
      batchKey,
      marks,
      `${selectedSubject} · ${selectedAssessment}`
    );
    toast.success(
      `Saved ${selectedSubject} marks (${selectedTerm}) for ${cohort.length} learners.`
    );
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      toast.success(`Attached marksheet image: ${file.name}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Marks &amp; Assessments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Capture assessment scores by subject, assessment type, and academic term
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setUploadDialogOpen(true)}
          >
            <Upload className="h-4 w-4" />
            Upload Marksheet Image
          </Button>
          <Button size="sm" onClick={handleSaveMarks}>
            Save Marks
          </Button>
        </div>
      </div>

      {/* Selector Controls */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Subject
            </label>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.name}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Assessment
            </label>
            <Select
              value={selectedAssessment}
              onValueChange={setSelectedAssessment}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASSESSMENTS.map((a) => (
                  <SelectItem key={a} value={a}>
                    {a}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Term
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

      {/* Main Layout: Marks Entry Table + Future AI Marksheet Scanning Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Marks Entry Table */}
        <Card className="lg:col-span-8 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <CardTitle>
                {selectedSubject} · {selectedAssessment}
              </CardTitle>
              <CardDescription>
                {selectedTerm} · Cohort average:{" "}
                <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                  {classAverage}%
                </span>
              </CardDescription>
            </div>
            <FileSpreadsheet className="h-5 w-5 text-slate-400" />
          </CardHeader>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Learner Name</TableHead>
                <TableHead className="w-40 text-right">Mark (%)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cohort.map((learner) => {
                const value = marks[learner.id] ?? 0;
                const isLow = value < 50;
                return (
                  <TableRow key={learner.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {learner.name}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          {learner.className} · {learner.studentNumber}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {isLow && (
                          <span className="text-xs font-medium text-red-600 dark:text-red-400 whitespace-nowrap">
                            Below 50%
                          </span>
                        )}
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={value}
                          onChange={(e) =>
                            handleMarkChange(learner.id, e.target.value)
                          }
                          aria-label={`Mark for ${learner.name}`}
                          className={`w-24 text-right font-mono-num ${
                            isLow
                              ? "border-red-300 text-red-600 dark:border-red-900 dark:text-red-400"
                              : ""
                          }`}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
            <Button
              variant="outline"
              onClick={() => setUploadDialogOpen(true)}
            >
              <Upload className="h-4 w-4" />
              Upload Marksheet Image
            </Button>
            <Button onClick={handleSaveMarks}>Save Marks</Button>
          </div>
        </Card>

        {/* Future AI Marksheet Scanning Card */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400 mb-2">
              <ScanLine className="h-5 w-5" />
            </div>
            <CardTitle>AI Marksheet Scanning</CardTitle>
            <CardDescription>
              Upcoming automated grade extraction from handwritten or printed paper marksheets
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/80 p-5 text-center dark:border-slate-700 dark:bg-slate-950/60">
              <Camera className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                Snap or upload a class marksheet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Future optical recognition will match student numbers, extract scores, and pre-fill this table for teacher verification.
              </p>
              {uploadedFileName && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#10B981]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Ready: {uploadedFileName}
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <p className="font-medium text-slate-800 dark:text-slate-200">
                Planned workflow capabilities:
              </p>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Automatic learner roster matching by student ID</li>
                <li>Confidence highlighting for ambiguous handwriting</li>
                <li>Direct sync to Supabase marks ledger after approval</li>
              </ul>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setUploadDialogOpen(true)}
            >
              <Upload className="h-4 w-4" />
              Upload Marksheet Image
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Upload Marksheet Image Modal */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Marksheet Image</DialogTitle>
            <DialogDescription>
              Attach a photo or scan of your paper marksheet for {selectedSubject} ({selectedTerm}).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileSelected}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center transition-colors hover:border-[#2563EB] hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-blue-500 cursor-pointer"
            >
              <Upload className="h-7 w-7 text-[#2563EB]" />
              <span className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                {uploadedFileName
                  ? `Selected: ${uploadedFileName}`
                  : "Choose marksheet image or PDF"}
              </span>
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Supports JPG, PNG, and scanned PDF sheets
              </span>
            </button>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setUploadDialogOpen(false)}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                if (!uploadedFileName) {
                  setUploadedFileName("grade10_math_marksheet_scan.jpg");
                }
                toast.success(
                  "Marksheet image queued for upcoming AI scanning pipeline."
                );
                setUploadDialogOpen(false);
              }}
            >
              Attach Image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

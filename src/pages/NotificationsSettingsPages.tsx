import React, { useState } from "react";
import { Bell, CheckCheck, Database, Send } from "lucide-react";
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
import { Switch } from "@/src/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    addNotification,
  } = useEduConnect();

  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [composeOpen, setComposeOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<
    "Attendance" | "Academics" | "Parents" | "Reports"
  >("Parents");

  const visible =
    filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addNotification({ title, description, category });
    toast.success("Announcement dispatched to parents and staff.");
    setTitle("");
    setDescription("");
    setComposeOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Notifications &amp; Announcements
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            School alerts, parent communications, and automated attendance notices
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
          <Button size="sm" onClick={() => setComposeOpen(true)}>
            <Send className="h-4 w-4" />
            Send Announcement
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            filter === "all"
              ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("unread")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            filter === "unread"
              ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          Unread ({notifications.filter((n) => !n.read).length})
        </button>
      </div>

      <Card className="divide-y divide-slate-100 dark:divide-slate-800">
        {visible.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Bell className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              All caught up
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              No unread notifications remain in your queue.
            </p>
          </div>
        ) : (
          visible.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    {!item.read && (
                      <span className="text-xs font-medium text-[#2563EB]">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    {item.category} · {item.timestamp}
                  </p>
                </div>
              </div>

              {!item.read && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markNotificationRead(item.id)}
                >
                  Mark Read
                </Button>
              )}
            </div>
          ))
        )}
      </Card>

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send School Announcement</DialogTitle>
            <DialogDescription>
              Broadcast a message to parents and teachers on EduConnect.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendBroadcast} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Subject Line
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Parent-Teacher Consultation Schedule"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Category
              </label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as typeof category)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Parents">Parents</SelectItem>
                  <SelectItem value="Academics">Academics</SelectItem>
                  <SelectItem value="Attendance">Attendance</SelectItem>
                  <SelectItem value="Reports">Reports</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Message
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
                placeholder="Write announcement details..."
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setComposeOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Send Announcement</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SettingsPage() {
  const { selectedSchool, darkMode, setDarkMode } = useEduConnect();
  const [schoolName, setSchoolName] = useState(selectedSchool.name);
  const [academicYear, setAcademicYear] = useState("2026 · Term 4");
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [parentDigest, setParentDigest] = useState(true);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          School Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure campus preferences, appearance, notifications, and data integration
        </p>
      </div>

      {/* Campus Details */}
      <Card>
        <CardHeader>
          <CardTitle>Campus Profile</CardTitle>
          <CardDescription>
            Primary institution settings displayed on academic reports and parent communications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                School Name
              </label>
              <Input
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Active Term
              </label>
              <Input
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              />
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => toast.success("School profile preferences saved.")}
          >
            Save Preferences
          </Button>
        </CardContent>
      </Card>

      {/* Appearance & Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance &amp; Parent Alerts</CardTitle>
          <CardDescription>
            Manage theme mode and automated guardian messaging rules
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 pt-0">
          <div className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Dark Mode
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch workspace surface to low-glare dark slate palette
              </p>
            </div>
            <Switch checked={darkMode} onCheckedChange={setDarkMode} />
          </div>

          <div className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Automated Absence SMS Alerts
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Notify guardians immediately when a learner is marked absent
              </p>
            </div>
            <Switch checked={smsAlerts} onCheckedChange={setSmsAlerts} />
          </div>

          <div className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Weekly Academic Digest
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Send weekly attendance and assessment summaries to parents every Friday
              </p>
            </div>
            <Switch checked={parentDigest} onCheckedChange={setParentDigest} />
          </div>
        </CardContent>
      </Card>

      {/* Supabase Readiness */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Database &amp; Supabase Readiness</CardTitle>
            <CardDescription>
              Normalized schema entities ready to connect to Supabase Postgres and Auth
            </CardDescription>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60 dark:text-emerald-400">
            <Database className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            {["schools", "learners", "teachers", "attendance_records", "marks", "subjects", "classes", "notifications"].map(
              (table) => (
                <div
                  key={table}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                >
                  {table}
                </div>
              )
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

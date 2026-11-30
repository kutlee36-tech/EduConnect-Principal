import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_ACTIVITIES,
  INITIAL_CLASSES,
  INITIAL_LEARNERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SUBJECTS,
  INITIAL_TEACHERS,
  SAMPLE_REPORTS,
  SCHOOLS,
} from "@/src/data/mockData";
import type {
  ActivityItem,
  AttendanceStatus,
  Learner,
  NavPage,
  NotificationItem,
  ReportRecord,
  School,
  SchoolClass,
  Subject,
  Teacher,
  UserRole,
} from "@/src/types/educonnect";

interface EduConnectContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  isLoadingView: boolean;
  triggerLoadingPreview: () => void;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (value: boolean) => void;
  isLoggedOut: boolean;
  setIsLoggedOut: (value: boolean) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  schools: School[];
  selectedSchool: School;
  setSelectedSchoolId: (id: string) => void;
  learners: Learner[];
  addLearner: (learner: Omit<Learner, "id" | "studentNumber">) => void;
  updateLearner: (id: string, patch: Partial<Learner>) => void;
  deleteLearner: (id: string) => void;
  importLearners: (items: Omit<Learner, "id" | "studentNumber">[]) => void;
  teachers: Teacher[];
  addTeacher: (teacher: Omit<Teacher, "id">) => void;
  updateTeacher: (id: string, patch: Partial<Teacher>) => void;
  classes: SchoolClass[];
  addClass: (cls: Omit<SchoolClass, "id">) => void;
  subjects: Subject[];
  addSubject: (subject: Omit<Subject, "id">) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (item: Omit<NotificationItem, "id" | "timestamp" | "read">) => void;
  activities: ActivityItem[];
  addActivity: (item: Omit<ActivityItem, "id" | "timestamp">) => void;
  attendanceRecords: Record<string, Record<string, AttendanceStatus>>;
  saveAttendanceBatch: (key: string, records: Record<string, AttendanceStatus>, label: string) => void;
  marksRecords: Record<string, Record<string, number>>;
  saveMarksBatch: (key: string, marks: Record<string, number>, label: string) => void;
  getReportForLearner: (learnerId: string, term?: string) => ReportRecord;
}

const EduConnectContext = createContext<EduConnectContextValue | null>(null);

export function EduConnectProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePageState] = useState<NavPage>("dashboard");
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedOut, setIsLoggedOut] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>("Principal");
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(SCHOOLS[0].id);

  const [learners, setLearners] = useState<Learner[]>(INITIAL_LEARNERS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [classes, setClasses] = useState<SchoolClass[]>(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);

  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, Record<string, AttendanceStatus>>>({});
  const [marksRecords, setMarksRecords] = useState<Record<string, Record<string, number>>>({});

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const setActivePage = (page: NavPage) => {
    setActivePageState(page);
    setMobileMenuOpen(false);
  };

  const triggerLoadingPreview = () => {
    setIsLoadingView(true);
    window.setTimeout(() => setIsLoadingView(false), 650);
  };

  const selectedSchool =
    SCHOOLS.find((s) => s.id === selectedSchoolId) ?? SCHOOLS[0];

  const addLearner = (learner: Omit<Learner, "id" | "studentNumber">) => {
    const nextNum = 1000 + learners.length + 1;
    const created: Learner = {
      ...learner,
      id: `lrn-${Date.now()}`,
      studentNumber: `EC-2026-${nextNum}`,
    };
    setLearners((prev) => [created, ...prev]);
    addActivity({
      title: `Enrolled learner ${created.name}`,
      actor: `${created.className} · Guardian: ${created.parentName}`,
      type: "notification",
    });
  };

  const updateLearner = (id: string, patch: Partial<Learner>) => {
    setLearners((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const deleteLearner = (id: string) => {
    setLearners((prev) => prev.filter((item) => item.id !== id));
  };

  const importLearners = (items: Omit<Learner, "id" | "studentNumber">[]) => {
    const base = learners.length + 1200;
    const created: Learner[] = items.map((item, idx) => ({
      ...item,
      id: `lrn-imp-${Date.now()}-${idx}`,
      studentNumber: `EC-2026-${base + idx}`,
    }));
    setLearners((prev) => [...created, ...prev]);
    addActivity({
      title: `Imported ${created.length} learners`,
      actor: "Batch CSV roster import completed",
      type: "notification",
    });
  };

  const addTeacher = (teacher: Omit<Teacher, "id">) => {
    setTeachers((prev) => [{ ...teacher, id: `tch-${Date.now()}` }, ...prev]);
  };

  const updateTeacher = (id: string, patch: Partial<Teacher>) => {
    setTeachers((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const addClass = (cls: Omit<SchoolClass, "id">) => {
    setClasses((prev) => [...prev, { ...cls, id: `cls-${Date.now()}` }]);
  };

  const addSubject = (subject: Omit<Subject, "id">) => {
    setSubjects((prev) => [...prev, { ...subject, id: `sub-${Date.now()}` }]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNotification = (
    item: Omit<NotificationItem, "id" | "timestamp" | "read">
  ) => {
    setNotifications((prev) => [
      {
        ...item,
        id: `notif-${Date.now()}`,
        timestamp: "Just now",
        read: false,
      },
      ...prev,
    ]);
  };

  const addActivity = (item: Omit<ActivityItem, "id" | "timestamp">) => {
    setActivities((prev) => [
      {
        ...item,
        id: `act-${Date.now()}`,
        timestamp: "Just now",
      },
      ...prev,
    ]);
  };

  const saveAttendanceBatch = (
    key: string,
    records: Record<string, AttendanceStatus>,
    label: string
  ) => {
    setAttendanceRecords((prev) => ({ ...prev, [key]: records }));
    const values = Object.values(records);
    const present = values.filter((v) => v === "present").length;
    const absent = values.filter((v) => v === "absent").length;
    const late = values.filter((v) => v === "late").length;
    addActivity({
      title: `Attendance submitted for ${label}`,
      actor: `${present} Present, ${absent} Absent, ${late} Late`,
      type: "attendance",
    });
    if (absent > 0) {
      addNotification({
        title: `${absent} learner${absent === 1 ? "" : "s"} marked absent in ${label}`,
        description: `Attendance register saved and guardian alerts queued for ${label}.`,
        category: "Attendance",
      });
    }
  };

  const saveMarksBatch = (
    key: string,
    marks: Record<string, number>,
    label: string
  ) => {
    setMarksRecords((prev) => ({ ...prev, [key]: marks }));
    addActivity({
      title: `${label} marks uploaded`,
      actor: `${Object.keys(marks).length} learner scores recorded`,
      type: "marks",
    });
    addNotification({
      title: `${label} marks published`,
      description: `Updated assessment marks are now visible in academic reports and the Parent Portal.`,
      category: "Academics",
    });
  };

  const getReportForLearner = (
    learnerId: string,
    term = "Term 4 · 2026"
  ): ReportRecord => {
    if (SAMPLE_REPORTS[learnerId]) {
      return { ...SAMPLE_REPORTS[learnerId], term };
    }
    const learner = learners.find((l) => l.id === learnerId) ?? learners[0];
    const base = learner.academicAverage;
    return {
      id: `rep-${learner.id}`,
      learnerId: learner.id,
      learnerName: learner.name,
      gradeClass: learner.className,
      term,
      generatedAt: "30 Nov 2026",
      overallAverage: base,
      attendanceRate: learner.attendanceRate,
      subjects: [
        {
          subject: "Mathematics",
          mark: Math.min(98, Math.max(28, base + 2)),
          classAverage: 74,
          teacher: "Mr Sipho Mokoena",
          assessmentsCount: 4,
          comment: "Solid progress across term assessments.",
        },
        {
          subject: "English Home Language",
          mark: Math.min(98, Math.max(32, base + 4)),
          classAverage: 79,
          teacher: "Mrs Claire van Wyk",
          assessmentsCount: 4,
          comment: "Consistent written comprehension and oral participation.",
        },
        {
          subject: "Physical Sciences",
          mark: Math.min(98, Math.max(25, base - 3)),
          classAverage: 71,
          teacher: "Dr Rajesh Pillay",
          assessmentsCount: 3,
          comment: "Good engagement during practical lab sessions.",
        },
        {
          subject: "Life Sciences",
          mark: Math.min(98, Math.max(30, base + 1)),
          classAverage: 77,
          teacher: "Ms Nomsa Dube",
          assessmentsCount: 3,
          comment: "Demonstrates steady grasp of core curriculum topics.",
        },
      ],
    };
  };

  return (
    <EduConnectContext.Provider
      value={{
        activePage,
        setActivePage,
        isLoadingView,
        triggerLoadingPreview,
        darkMode,
        setDarkMode,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        isLoggedOut,
        setIsLoggedOut,
        userRole,
        setUserRole,
        schools: SCHOOLS,
        selectedSchool,
        setSelectedSchoolId,
        learners,
        addLearner,
        updateLearner,
        deleteLearner,
        importLearners,
        teachers,
        addTeacher,
        updateTeacher,
        classes,
        addClass,
        subjects,
        addSubject,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        addNotification,
        activities,
        addActivity,
        attendanceRecords,
        saveAttendanceBatch,
        marksRecords,
        saveMarksBatch,
        getReportForLearner,
      }}
    >
      {children}
    </EduConnectContext.Provider>
  );
}

export function useEduConnect() {
  const ctx = useContext(EduConnectContext);
  if (!ctx) {
    throw new Error("useEduConnect must be used inside EduConnectProvider");
  }
  return ctx;
}

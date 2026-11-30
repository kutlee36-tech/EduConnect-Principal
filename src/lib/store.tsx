import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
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
import {
  createLearnerInSupabase,
  deleteLearnerInSupabase,
  fetchLearnersBySchool,
  getLoggedInPrincipalProfile,
  importLearnersInSupabase,
  updateLearnerInSupabase,
} from "@/src/lib/learnersService";
import { isSupabaseConfigured, supabase } from "@/src/lib/supabase";
import type {
  ActivityItem,
  AttendanceStatus,
  Learner,
  NavPage,
  NotificationItem,
  PrincipalProfile,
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
  principalProfile: PrincipalProfile | null;
  authChecked: boolean;
  supabaseConfigured: boolean;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signOutSupabase: () => Promise<void>;
  learners: Learner[];
  learnersLoading: boolean;
  learnersError: string | null;
  refreshLearners: () => Promise<void>;
  addLearner: (
    learner: Omit<Learner, "id" | "studentNumber">
  ) => Promise<void>;
  updateLearner: (id: string, patch: Partial<Learner>) => Promise<void>;
  deleteLearner: (id: string) => Promise<void>;
  importLearners: (
    items: Omit<Learner, "id" | "studentNumber">[]
  ) => Promise<void>;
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
  addNotification: (
    item: Omit<NotificationItem, "id" | "timestamp" | "read">
  ) => void;
  activities: ActivityItem[];
  addActivity: (item: Omit<ActivityItem, "id" | "timestamp">) => void;
  attendanceRecords: Record<string, Record<string, AttendanceStatus>>;
  saveAttendanceBatch: (
    key: string,
    records: Record<string, AttendanceStatus>,
    label: string
  ) => void;
  marksRecords: Record<string, Record<string, number>>;
  saveMarksBatch: (
    key: string,
    marks: Record<string, number>,
    label: string
  ) => void;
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
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(
    SCHOOLS[0].id
  );

  const [principalProfile, setPrincipalProfile] =
    useState<PrincipalProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);

  const [learners, setLearners] = useState<Learner[]>(
    isSupabaseConfigured ? [] : INITIAL_LEARNERS
  );
  const [learnersLoading, setLearnersLoading] = useState<boolean>(
    isSupabaseConfigured
  );
  const [learnersError, setLearnersError] = useState<string | null>(null);

  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [classes, setClasses] = useState<SchoolClass[]>(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [activities, setActivities] =
    useState<ActivityItem[]>(INITIAL_ACTIVITIES);

  const [attendanceRecords, setAttendanceRecords] = useState<
    Record<string, Record<string, AttendanceStatus>>
  >({});
  const [marksRecords, setMarksRecords] = useState<
    Record<string, Record<string, number>>
  >({});

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const addActivity = useCallback(
    (item: Omit<ActivityItem, "id" | "timestamp">) => {
      setActivities((prev) => [
        {
          ...item,
          id: `act-${Date.now()}`,
          timestamp: "Just now",
        },
        ...prev,
      ]);
    },
    []
  );

  const refreshLearners = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLearnersLoading(false);
      setLearnersError(null);
      return;
    }

    setLearnersLoading(true);
    setLearnersError(null);

    try {
      const { profile, error: profileError } =
        await getLoggedInPrincipalProfile();

      if (profileError) {
        setPrincipalProfile(null);
        setLearnersError(profileError);
        setLearners([]);
        return;
      }

      if (!profile) {
        setPrincipalProfile(null);
        setLearners([]);
        return;
      }

      setPrincipalProfile(profile);
      const rows = await fetchLearnersBySchool(profile.school_id);
      setLearners(rows);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load learners from Supabase.";
      setLearnersError(message);
    } finally {
      setLearnersLoading(false);
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthChecked(true);
      setLearnersLoading(false);
      return;
    }

    void refreshLearners();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshLearners();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshLearners]);

  const signInWithEmail = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { error: "Supabase is not configured." };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { error: error.message };
    }
    await refreshLearners();
    setIsLoggedOut(false);
    return { error: null };
  };

  const signOutSupabase = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setPrincipalProfile(null);
    setLearners([]);
    setIsLoggedOut(true);
  };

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

  const addLearner = async (learner: Omit<Learner, "id" | "studentNumber">) => {
    const nextNum = 1000 + learners.length + 1;
    const studentNumber = `EC-2026-${nextNum}`;

    if (isSupabaseConfigured) {
      if (!principalProfile?.school_id) {
        throw new Error(
          "Sign in with your principal account to add learners."
        );
      }
      const created = await createLearnerInSupabase(
        learner,
        principalProfile.school_id,
        studentNumber
      );
      setLearners((prev) => [created, ...prev]);
      addActivity({
        title: `Enrolled learner ${created.name}`,
        actor: `${created.className} · Guardian: ${created.parentName}`,
        type: "notification",
      });
      return;
    }

    const created: Learner = {
      ...learner,
      id: `lrn-${Date.now()}`,
      studentNumber,
    };
    setLearners((prev) => [created, ...prev]);
    addActivity({
      title: `Enrolled learner ${created.name}`,
      actor: `${created.className} · Guardian: ${created.parentName}`,
      type: "notification",
    });
  };

  const updateLearner = async (id: string, patch: Partial<Learner>) => {
    if (isSupabaseConfigured) {
      if (!principalProfile?.school_id) {
        throw new Error(
          "Sign in with your principal account to update learners."
        );
      }
      const updated = await updateLearnerInSupabase(
        id,
        principalProfile.school_id,
        patch
      );
      setLearners((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      return;
    }

    setLearners((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const deleteLearner = async (id: string) => {
    if (isSupabaseConfigured) {
      if (!principalProfile?.school_id) {
        throw new Error(
          "Sign in with your principal account to delete learners."
        );
      }
      await deleteLearnerInSupabase(id, principalProfile.school_id);
      setLearners((prev) => prev.filter((item) => item.id !== id));
      return;
    }

    setLearners((prev) => prev.filter((item) => item.id !== id));
  };

  const importLearners = async (
    items: Omit<Learner, "id" | "studentNumber">[]
  ) => {
    if (isSupabaseConfigured) {
      if (!principalProfile?.school_id) {
        throw new Error(
          "Sign in with your principal account to import learners."
        );
      }
      const created = await importLearnersInSupabase(
        items,
        principalProfile.school_id,
        learners.length + 1200
      );
      setLearners((prev) => [...created, ...prev]);
      addActivity({
        title: `Imported ${created.length} learners`,
        actor: "Batch CSV roster import completed",
        type: "notification",
      });
      return;
    }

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
    const learner =
      learners.find((l) => l.id === learnerId) ??
      learners[0] ??
      INITIAL_LEARNERS[0];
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
        principalProfile,
        authChecked,
        supabaseConfigured: isSupabaseConfigured,
        signInWithEmail,
        signOutSupabase,
        learners,
        learnersLoading,
        learnersError,
        refreshLearners,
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

export type NavPage =
  | "dashboard"
  | "learners"
  | "teachers"
  | "classes"
  | "subjects"
  | "attendance"
  | "marks"
  | "reports"
  | "notifications"
  | "parents"
  | "settings";

export type UserRole = "Principal" | "Teacher" | "Parent";

export interface School {
  id: string;
  name: string;
  type: "Primary" | "Secondary" | "Combined";
  city: string;
  learnerCount: number;
  teacherCount: number;
  attendanceRate: number;
  academicAverage: number;
}

export type LearnerStatus = "Active" | "Inactive" | "At Risk";

export interface PrincipalProfile {
  id: string;
  school_id: string;
  full_name?: string;
  email?: string;
  role?: string;
}

export interface Learner {
  id: string;
  schoolId?: string;
  name: string;
  studentNumber: string;
  grade: string;
  className: string;
  parentName: string;
  parentEmail: string;
  phone: string;
  status: LearnerStatus;
  attendanceRate: number;
  academicAverage: number;
  avatarUrl?: string;
}

export type TeacherStatus = "Active" | "Inactive";

export interface Teacher {
  id: string;
  name: string;
  email: string;
  subject: string;
  grades: string[];
  classesManaged: number;
  status: TeacherStatus;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: string;
  classTeacher: string;
  room: string;
  enrolled: number;
  capacity: number;
  attendanceRate: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  department: string;
  leadTeacher: string;
  grades: string[];
  averageMark: number;
}

export type AttendanceStatus = "present" | "absent" | "late";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  category: "Attendance" | "Academics" | "Parents" | "Reports";
  timestamp: string;
  read: boolean;
}

export interface ActivityItem {
  id: string;
  title: string;
  actor: string;
  timestamp: string;
  type: "attendance" | "marks" | "notification" | "report";
}

export interface SubjectMark {
  subject: string;
  mark: number;
  classAverage: number;
  teacher: string;
  assessmentsCount: number;
  comment: string;
}

export interface ReportRecord {
  id: string;
  learnerId: string;
  learnerName: string;
  gradeClass: string;
  term: string;
  generatedAt: string;
  overallAverage: number;
  attendanceRate: number;
  subjects: SubjectMark[];
}

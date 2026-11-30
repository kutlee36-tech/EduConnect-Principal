import { isSupabaseConfigured, supabase } from "@/src/lib/supabase";
import type {
  Learner,
  LearnerStatus,
  PrincipalProfile,
} from "@/src/types/educonnect";

function normalizeStatus(raw: unknown): LearnerStatus {
  if (raw === "At Risk" || raw === "Inactive" || raw === "Active") {
    return raw;
  }
  if (typeof raw === "string") {
    const lower = raw.toLowerCase();
    if (lower === "at risk" || lower === "at_risk") return "At Risk";
    if (lower === "inactive") return "Inactive";
  }
  return "Active";
}

export function mapRowToLearner(row: Record<string, unknown>): Learner {
  const firstName = typeof row.first_name === "string" ? row.first_name : "";
  const lastName = typeof row.last_name === "string" ? row.last_name : "";
  const combinedName = [firstName, lastName].filter(Boolean).join(" ");

  const name =
    (typeof row.name === "string" && row.name) ||
    (typeof row.full_name === "string" && row.full_name) ||
    combinedName ||
    "Unnamed Learner";

  const grade = typeof row.grade === "string" && row.grade ? row.grade : "Grade 8";
  const className =
    (typeof row.class_name === "string" && row.class_name) ||
    (typeof row.class === "string" && row.class) ||
    `${grade}A`;

  return {
    id: String(row.id ?? ""),
    schoolId: typeof row.school_id === "string" ? row.school_id : undefined,
    name,
    studentNumber:
      (typeof row.student_number === "string" && row.student_number) ||
      (typeof row.admission_number === "string" && row.admission_number) ||
      "—",
    grade,
    className,
    parentName:
      (typeof row.parent_name === "string" && row.parent_name) ||
      (typeof row.guardian_name === "string" && row.guardian_name) ||
      "—",
    parentEmail:
      (typeof row.parent_email === "string" && row.parent_email) ||
      (typeof row.guardian_email === "string" && row.guardian_email) ||
      "",
    phone:
      (typeof row.phone === "string" && row.phone) ||
      (typeof row.parent_phone === "string" && row.parent_phone) ||
      (typeof row.guardian_phone === "string" && row.guardian_phone) ||
      "—",
    status: normalizeStatus(row.status),
    attendanceRate:
      typeof row.attendance_rate === "number" ? row.attendance_rate : 92,
    academicAverage:
      typeof row.academic_average === "number" ? row.academic_average : 75,
    avatarUrl: typeof row.avatar_url === "string" ? row.avatar_url : undefined,
  };
}

export async function getLoggedInPrincipalProfile(): Promise<{
  profile: PrincipalProfile | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured) {
    return {
      profile: null,
      error: "Supabase environment variables are not configured.",
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    return { profile: null, error: authError.message };
  }

  if (!user) {
    return { profile: null, error: null };
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select("id, school_id, full_name, email, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    return { profile: null, error: profileError.message };
  }

  const schoolId =
    (profileRow?.school_id as string | undefined) ??
    (user.user_metadata?.school_id as string | undefined);

  if (!schoolId) {
    return {
      profile: null,
      error: "No school_id is linked to the logged-in principal profile.",
    };
  }

  return {
    profile: {
      id: user.id,
      school_id: schoolId,
      full_name:
        (profileRow?.full_name as string | undefined) ??
        (user.user_metadata?.full_name as string | undefined) ??
        undefined,
      email: (profileRow?.email as string | undefined) ?? user.email ?? undefined,
      role: (profileRow?.role as string | undefined) ?? "Principal",
    },
    error: null,
  };
}

export async function fetchLearnersBySchool(
  schoolId: string
): Promise<Learner[]> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase environment variables are not configured.");
  }

  const { data, error } = await supabase
    .from("learners")
    .select("*")
    .eq("school_id", schoolId);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) =>
    mapRowToLearner(row as Record<string, unknown>)
  );
}

export async function createLearnerInSupabase(
  learner: Omit<Learner, "id" | "studentNumber">,
  schoolId: string,
  studentNumber: string
): Promise<Learner> {
  const payload = {
    school_id: schoolId,
    student_number: studentNumber,
    name: learner.name.trim(),
    grade: learner.grade,
    class_name: learner.className,
    parent_name: learner.parentName.trim(),
    parent_email: learner.parentEmail.trim(),
    phone: learner.phone.trim(),
    status: learner.status,
    attendance_rate: learner.attendanceRate,
    academic_average: learner.academicAverage,
  };

  const { data, error } = await supabase
    .from("learners")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToLearner(data as Record<string, unknown>);
}

export async function updateLearnerInSupabase(
  id: string,
  schoolId: string,
  patch: Partial<Learner>
): Promise<Learner> {
  const payload: Record<string, unknown> = {};
  if (patch.name !== undefined) payload.name = patch.name.trim();
  if (patch.grade !== undefined) payload.grade = patch.grade;
  if (patch.className !== undefined) payload.class_name = patch.className;
  if (patch.parentName !== undefined)
    payload.parent_name = patch.parentName.trim();
  if (patch.parentEmail !== undefined)
    payload.parent_email = patch.parentEmail.trim();
  if (patch.phone !== undefined) payload.phone = patch.phone.trim();
  if (patch.status !== undefined) payload.status = patch.status;
  if (patch.attendanceRate !== undefined)
    payload.attendance_rate = patch.attendanceRate;
  if (patch.academicAverage !== undefined)
    payload.academic_average = patch.academicAverage;

  const { data, error } = await supabase
    .from("learners")
    .update(payload)
    .eq("id", id)
    .eq("school_id", schoolId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToLearner(data as Record<string, unknown>);
}

export async function deleteLearnerInSupabase(
  id: string,
  schoolId: string
): Promise<void> {
  const { error } = await supabase
    .from("learners")
    .delete()
    .eq("id", id)
    .eq("school_id", schoolId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function importLearnersInSupabase(
  items: Omit<Learner, "id" | "studentNumber">[],
  schoolId: string,
  startingCount: number
): Promise<Learner[]> {
  const payload = items.map((learner, idx) => ({
    school_id: schoolId,
    student_number: `EC-2026-${startingCount + idx + 1}`,
    name: learner.name.trim(),
    grade: learner.grade,
    class_name: learner.className,
    parent_name: learner.parentName.trim(),
    parent_email: learner.parentEmail.trim(),
    phone: learner.phone.trim(),
    status: learner.status,
    attendance_rate: learner.attendanceRate,
    academic_average: learner.academicAverage,
  }));

  const { data, error } = await supabase
    .from("learners")
    .insert(payload)
    .select("*");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) =>
    mapRowToLearner(row as Record<string, unknown>)
  );
}

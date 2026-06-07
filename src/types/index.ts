// ─── DATABASE ROW TYPES ──────────────────────────────────────────────────────

export type Profile = {
  id: number           // The 8-digit index number e.g. 80000100
  full_name: string
  phone_number: string
  email: string | null
  grade: number        // 6 to 11
  photo_url: string | null
  created_at: string
}

export type Admin = {
  id: string           // UUID from Supabase Auth
  full_name: string
  email: string
  role: string
  created_at: string
}

export type Exam = {
  id: number
  exam_name: string
  grade: number
  created_at: string
}

export type Mark = {
  id: number
  student_id: number
  exam_id: number
  score: number
  script_url: string | null
  uploaded_at: string
  is_deleted: boolean
}

// ─── JOINED / ENRICHED TYPES ─────────────────────────────────────────────────

// Used on the student marks page — mark + exam name together
export type MarkWithExam = Mark & {
  exams: Pick<Exam, 'exam_name' | 'grade'>
}

// Used on the admin marks panel — mark + student name together
export type MarkWithStudent = Mark & {
  profiles: Pick<Profile, 'full_name' | 'id'>
}

// ─── FORM / ACTION TYPES ─────────────────────────────────────────────────────

export type RegisterFormData = {
  full_name: string
  phone_number: string
  email?: string
  grade: number
  password: string
  confirm_password: string
}

export type ActionResponse = {
  success: boolean
  message: string
  data?: unknown
}
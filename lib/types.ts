export type ScheduleCategory = "deep_work" | "admin" | "health" | "social";
export type ScheduleStatus = "PLANNED" | "PENDING_CONFIRMATION" | "COMPLETED";

export interface Schedule {
  id: string;
  title: string;
  isFixed: boolean;
  startTime: string;
  endTime: string;
  priority: number;
  category: ScheduleCategory;
  status?: ScheduleStatus;
  aiReasoning?: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  bufferMinutes: number;
  timezone: string;
  sleepStart: string;
  /** Status akses AI */
  aiAccessEnabled?: boolean;
  /** ISO timestamp batas subscription, null = permanen */
  aiAccessExpiresAt?: string | null;
  /** true jika akses permanen (enabled + no expiry) */
  aiAccessPermanent?: boolean;
}

export interface AuthResponse {
  id: string;
  email: string;
  token: string;
  message?: string;
}

export interface BurnoutWarning {
  suggestion: string;
}

export interface ScheduleAnalysis {
  burnoutWarnings: BurnoutWarning[];
  triage: {
    isOverload: boolean;
    suggestion?: string;
  };
}

export interface ScheduleWithAnalysis {
  schedules: Schedule[];
  burnoutWarnings?: BurnoutWarning[];
  triage?: ScheduleAnalysis["triage"];
}

export interface ConflictInfo {
  title: string;
  startTime: string;
  endTime: string;
  isFixed: boolean;
}

export interface AlternativeSlot {
  start: string;
  end: string;
}

/** Error codes dari backend */
export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "BAD_REQUEST"
  | "AI_ACCESS_DENIED";

export interface ApiErrorBody {
  error: string;
  code?: ApiErrorCode;
  message?: string;
  timestamp?: string;
  /** untuk konflik jadwal */
  action?: string;
  conflicts?: ConflictInfo[];
  alternativeSlots?: AlternativeSlot[];
  retryAfter?: number;
  /** untuk AI_ACCESS_DENIED saat subscription kedaluwarsa */
  expiresAt?: string;
}


export interface ConflictError extends ApiErrorBody {
  conflicts: ConflictInfo[];
}

export interface AIActivity {
  title: string;
  start: string;
  end: string;
  startDisplay?: string;
  endDisplay?: string;
  is_fixed: boolean;
  category: ScheduleCategory;
  priority: number;
}

export interface AIProposal {
  action: "DRAFT_CREATED" | "OPTIMIZATION_SUGGESTED" | "TRIAGE_REQUIRED";
  summary: string;
  data: {
    new_activities: AIActivity[];
    shifted_activities: AIActivity[];
    alternative_slots: AlternativeSlot[];
  };
  ai_reasoning: string;
  status?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  source: string;
  payloadBefore?: string;
  payloadAfter?: string;
  createdAt: string;
}

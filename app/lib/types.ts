// app/lib/types.ts
export type ScheduleType = 
  | "study" 
  | "break" 
  | "free" 
  | "class" 
  | "exam" 
  | "deadline";

export type Schedule = {
  id: string;
  user_id: string;
  type: ScheduleType;
  title: string;
  description?: string;
  start_time: string; // ISO format
  end_time: string;
  color: string;
  recurrence?: "daily" | "weekly" | null;
  recurrence_days?: number[]; // [1,3,5] = Mon, Wed, Fri
};

export type Task = {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  deadline: string;
  priority: "low" | "medium" | "high";
  estimated_hours: number;
  completed: boolean;
  created_at: string;
};

export type Preference = {
  user_id: string;
  study_hours_per_day: number;
  break_duration: number; // minutes
  productive_start_hour: number; // 8 = 08:00
  productive_end_hour: number; // 22 = 22:00
  study_session_duration: number; // minutes
};

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  created_at: string;
};

export type DashboardStats = {
  total_study_hours: number;
  completed_tasks: number;
  upcoming_deadlines: number;
  weekly_progress: number;
};

export type TimeSlot = {
  date: string;
  start_hour: number;
  end_hour: number;
  available: boolean;
};
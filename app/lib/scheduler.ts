// app/lib/scheduler.ts - BACKTRACKING ALGORITHM
import { Schedule, Task, Preference, TimeSlot } from "./types";

/**
 * 🧠 BACKTRACKING SCHEDULER
 * Mengisi waktu kosong dengan study sessions secara optimal
 */

export class SmartScheduler {
  private schedules: Schedule[];
  private tasks: Task[];
  private preferences: Preference;

  constructor(
    schedules: Schedule[],
    tasks: Task[],
    preferences: Preference
  ) {
    this.schedules = schedules;
    this.tasks = tasks;
    this.preferences = preferences;
  }

  /**
   * 🎯 MAIN FUNCTION - Generate Study Schedule
   */
  public generateStudySchedule(startDate: Date, endDate: Date): Schedule[] {
    const newSchedules: Schedule[] = [];
    const uncompletedTasks = this.tasks.filter(t => !t.completed);

    // Sort tasks by deadline (urgent first)
    uncompletedTasks.sort((a, b) => 
      new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    );

    for (const task of uncompletedTasks) {
      const allocated = this.allocateTaskTime(task, startDate, endDate);
      newSchedules.push(...allocated);
    }

    return newSchedules;
  }

  /**
   * 🔄 BACKTRACKING - Allocate time for a task
   */
  private allocateTaskTime(
    task: Task,
    startDate: Date,
    endDate: Date
  ): Schedule[] {
    const result: Schedule[] = [];
    const remainingHours = task.estimated_hours;
    const sessionDuration = this.preferences.study_session_duration / 60; // to hours

    const sessions = Math.ceil(remainingHours / sessionDuration);
    
    // Get available slots
    const availableSlots = this.getAvailableSlots(startDate, new Date(task.deadline));

    // BACKTRACKING: Try to fit sessions
    const allocated = this.backtrack(sessions, availableSlots, sessionDuration);

    allocated.forEach((slot, index) => {
      const startTime = new Date(slot.date);
      startTime.setHours(slot.start_hour, 0, 0, 0);
      
      const endTime = new Date(startTime);
      endTime.setHours(startTime.getHours() + sessionDuration);

      result.push({
        id: `study_${task.id}_${index}`,
        user_id: task.user_id,
        type: "study",
        title: `Study: ${task.title}`,
        description: `Session ${index + 1}/${sessions}`,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        color: "#3b82f6",
        recurrence: null,
      });

      // Add break after study
      if (index < sessions - 1) {
        const breakStart = new Date(endTime);
        const breakEnd = new Date(breakStart);
        breakEnd.setMinutes(breakStart.getMinutes() + this.preferences.break_duration);

        result.push({
          id: `break_${task.id}_${index}`,
          user_id: task.user_id,
          type: "break",
          title: "Break Time",
          description: "Rest & recharge",
          start_time: breakStart.toISOString(),
          end_time: breakEnd.toISOString(),
          color: "#10b981",
          recurrence: null,
        });
      }
    });

    return result;
  }

  /**
   * 🎲 BACKTRACKING CORE
   */
  private backtrack(
    sessionsNeeded: number,
    availableSlots: TimeSlot[],
    sessionDuration: number,
    currentIndex = 0,
    result: TimeSlot[] = []
  ): TimeSlot[] {
    // Base case: all sessions allocated
    if (result.length === sessionsNeeded) {
      return result;
    }

    // Try each slot
    for (let i = currentIndex; i < availableSlots.length; i++) {
      const slot = availableSlots[i];

      if (this.isSlotValid(slot, sessionDuration)) {
        result.push(slot);

        // Recurse
        const solution = this.backtrack(
          sessionsNeeded,
          availableSlots,
          sessionDuration,
          i + 1,
          result
        );

        if (solution.length === sessionsNeeded) {
          return solution;
        }

        // Backtrack
        result.pop();
      }
    }

    return result;
  }

  /**
   * 📅 Get available time slots
   */
  private getAvailableSlots(startDate: Date, endDate: Date): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const current = new Date(startDate);

    while (current <= endDate) {
      const dateStr = current.toISOString().split('T')[0];
      
      // Generate hourly slots within productive hours
      for (
        let hour = this.preferences.productive_start_hour;
        hour < this.preferences.productive_end_hour;
        hour++
      ) {
        const slotStart = new Date(current);
        slotStart.setHours(hour, 0, 0, 0);

        const slotEnd = new Date(slotStart);
        slotEnd.setHours(hour + 1);

        // Check if slot conflicts with existing schedules
        const hasConflict = this.schedules.some(s => {
          const schedStart = new Date(s.start_time);
          const schedEnd = new Date(s.end_time);
          return slotStart < schedEnd && slotEnd > schedStart;
        });

        if (!hasConflict) {
          slots.push({
            date: dateStr,
            start_hour: hour,
            end_hour: hour + 1,
            available: true,
          });
        }
      }

      current.setDate(current.getDate() + 1);
    }

    return slots;
  }

  /**
   * ✅ Validate slot
   */
  private isSlotValid(slot: TimeSlot, durationNeeded: number): boolean {
    const availableDuration = slot.end_hour - slot.start_hour;
    return slot.available && availableDuration >= durationNeeded;
  }

  /**
   * 🔁 Auto-reschedule when schedule changes
   */
  public reschedule(
    deletedScheduleId: string,
    startDate: Date,
    endDate: Date
  ): Schedule[] {
    // Remove deleted schedule
    this.schedules = this.schedules.filter(s => s.id !== deletedScheduleId);

    // Regenerate
    return this.generateStudySchedule(startDate, endDate);
  }
}

/**
 * 🎨 Get color by schedule type
 */
export function getColorByType(type: string): string {
  const colors: Record<string, string> = {
    study: "#3b82f6",
    break: "#10b981",
    free: "#6b7280",
    class: "#8b5cf6",
    exam: "#ef4444",
    deadline: "#f59e0b",
  };
  return colors[type] || "#6b7280";
}

/**
 * 📊 Calculate weekly study hours
 */
export function calculateWeeklyHours(schedules: Schedule[]): number {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  const weeklyStudy = schedules.filter(s => {
    const start = new Date(s.start_time);
    return s.type === "study" && start >= weekStart && start < weekEnd;
  });

  return weeklyStudy.reduce((total, s) => {
    const start = new Date(s.start_time);
    const end = new Date(s.end_time);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return total + hours;
  }, 0);
}
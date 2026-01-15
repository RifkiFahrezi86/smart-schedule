// app/lib/db.ts
import { sql } from "@vercel/postgres";
import { Schedule, Task, Preference, DashboardStats } from "./types";

/**
 * 📊 DASHBOARD STATS
 */
export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());

  const [studyHours, completedTasks, upcomingDeadlines] = await Promise.all([
    sql`
      SELECT COALESCE(
        SUM(EXTRACT(EPOCH FROM (end_time::timestamp - start_time::timestamp)) / 3600), 
        0
      ) as hours
      FROM schedules
      WHERE user_id = ${userId}
        AND type = 'study'
        AND start_time >= ${weekStart.toISOString()}
    `,
    sql`
      SELECT COUNT(*) as count
      FROM tasks
      WHERE user_id = ${userId}
        AND completed = true
    `,
    sql`
      SELECT COUNT(*) as count
      FROM tasks
      WHERE user_id = ${userId}
        AND completed = false
        AND deadline >= NOW()
        AND deadline <= NOW() + INTERVAL '7 days'
    `,
  ]);

  return {
    total_study_hours: Number(studyHours.rows[0].hours),
    completed_tasks: Number(completedTasks.rows[0].count),
    upcoming_deadlines: Number(upcomingDeadlines.rows[0].count),
    weekly_progress: 75, // Placeholder - bisa dihitung dari target
  };
}

/**
 * 📅 GET SCHEDULES
 */
export async function getSchedules(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<Schedule[]> {
  const { rows } = await sql<Schedule>`
    SELECT *
    FROM schedules
    WHERE user_id = ${userId}
      AND start_time >= ${startDate.toISOString()}
      AND start_time <= ${endDate.toISOString()}
    ORDER BY start_time ASC
  `;
  return rows;
}

/**
 * ✅ GET TASKS
 */
export async function getTasks(userId: string): Promise<Task[]> {
  const { rows } = await sql<Task>`
    SELECT *
    FROM tasks
    WHERE user_id = ${userId}
    ORDER BY deadline ASC, priority DESC
  `;
  return rows;
}

/**
 * ⚙️ GET USER PREFERENCES
 */
export async function getPreferences(userId: string): Promise<Preference> {
  const { rows } = await sql<Preference>`
    SELECT *
    FROM preferences
    WHERE user_id = ${userId}
    LIMIT 1
  `;

  return rows[0] || {
    user_id: userId,
    study_hours_per_day: 4,
    break_duration: 15,
    productive_start_hour: 8,
    productive_end_hour: 22,
    study_session_duration: 60,
  };
}

/**
 * 📝 GET UPCOMING TASKS
 */
export async function getUpcomingTasks(userId: string, limit = 5): Promise<Task[]> {
  const { rows } = await sql<Task>`
    SELECT *
    FROM tasks
    WHERE user_id = ${userId}
      AND completed = false
      AND deadline >= NOW()
    ORDER BY deadline ASC
    LIMIT ${limit}
  `;
  return rows;
}

/**
 * 📈 GET WEEKLY SCHEDULE SUMMARY
 */
export async function getWeeklySummary(userId: string) {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());

  const { rows } = await sql`
    SELECT
      TO_CHAR(start_time, 'Day') as day,
      SUM(EXTRACT(EPOCH FROM (end_time::timestamp - start_time::timestamp)) / 3600) as hours
    FROM schedules
    WHERE user_id = ${userId}
      AND type = 'study'
      AND start_time >= ${weekStart.toISOString()}
    GROUP BY TO_CHAR(start_time, 'Day'), EXTRACT(DOW FROM start_time)
    ORDER BY EXTRACT(DOW FROM start_time)
  `;

  return rows.map(r => ({
    day: r.day.trim(),
    hours: Number(r.hours),
  }));
}

/**
 * 🔍 GET SCHEDULE BY ID
 */
export async function getScheduleById(id: string): Promise<Schedule | null> {
  const { rows } = await sql<Schedule>`
    SELECT * FROM schedules WHERE id = ${id} LIMIT 1
  `;
  return rows[0] || null;
}

/**
 * 🔍 GET TASK BY ID
 */
export async function getTaskById(id: string): Promise<Task | null> {
  const { rows } = await sql<Task>`
    SELECT * FROM tasks WHERE id = ${id} LIMIT 1
  `;
  return rows[0] || null;
}
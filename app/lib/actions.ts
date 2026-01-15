// app/lib/actions.ts
"use server";

import { sql } from "@vercel/postgres";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getColorByType } from "./scheduler";

/* ============================================
   🔐 AUTH
============================================ */

export async function loginUser(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    throw new Error("Email dan password wajib diisi");
  }

  const { rows } = await sql`
    SELECT id, name, email, password
    FROM users
    WHERE email = ${email}
  `;

  const user = rows[0];
  if (!user) throw new Error("User tidak ditemukan");

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new Error("Password salah");

  const cookieStore = await cookies();
  cookieStore.set("userId", user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  redirect("/dashboard");
}

export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.delete("userId");
  redirect("/login");
}

/* ============================================
   📅 SCHEDULE ACTIONS
============================================ */

export async function createSchedule(formData: FormData) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) throw new Error("Unauthorized");

  const type = formData.get("type") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const startTime = formData.get("start_time") as string;
  const endTime = formData.get("end_time") as string;
  const recurrence = formData.get("recurrence") as string | null;

  const color = getColorByType(type);

  await sql`
    INSERT INTO schedules (user_id, type, title, description, start_time, end_time, color, recurrence)
    VALUES (${userId}, ${type}, ${title}, ${description}, ${startTime}, ${endTime}, ${color}, ${recurrence})
  `;

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/calendar");
  redirect("/dashboard/calendar");
}

export async function updateSchedule(formData: FormData) {
  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const startTime = formData.get("start_time") as string;
  const endTime = formData.get("end_time") as string;

  await sql`
    UPDATE schedules
    SET title = ${title},
        description = ${description},
        start_time = ${startTime},
        end_time = ${endTime}
    WHERE id = ${id}
  `;

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/calendar");
  redirect("/dashboard/calendar");
}

export async function deleteSchedule(id: string) {
  await sql`DELETE FROM schedules WHERE id = ${id}`;
  
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/calendar");
  redirect("/dashboard/calendar");
}

/* ============================================
   ✅ TASK ACTIONS
============================================ */

export async function createTask(formData: FormData) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) throw new Error("Unauthorized");

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const deadline = formData.get("deadline") as string;
  const priority = formData.get("priority") as string;
  const estimatedHours = Number(formData.get("estimated_hours"));

  await sql`
    INSERT INTO tasks (user_id, title, description, deadline, priority, estimated_hours, completed)
    VALUES (${userId}, ${title}, ${description}, ${deadline}, ${priority}, ${estimatedHours}, false)
  `;

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard/study-plan");
  redirect("/dashboard/tasks");
}

export async function updateTask(formData: FormData) {
  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const deadline = formData.get("deadline") as string;
  const priority = formData.get("priority") as string;
  const estimatedHours = Number(formData.get("estimated_hours"));

  await sql`
    UPDATE tasks
    SET title = ${title},
        description = ${description},
        deadline = ${deadline},
        priority = ${priority},
        estimated_hours = ${estimatedHours}
    WHERE id = ${id}
  `;

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
  redirect("/dashboard/tasks");
}

export async function toggleTaskComplete(id: string) {
  await sql`
    UPDATE tasks
    SET completed = NOT completed
    WHERE id = ${id}
  `;

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
}

export async function deleteTask(id: string) {
  await sql`DELETE FROM tasks WHERE id = ${id}`;
  
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
  redirect("/dashboard/tasks");
}

/* ============================================
   ⚙️ PREFERENCES
============================================ */

export async function updatePreferences(formData: FormData) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) throw new Error("Unauthorized");

  const studyHoursPerDay = Number(formData.get("study_hours_per_day"));
  const breakDuration = Number(formData.get("break_duration"));
  const productiveStartHour = Number(formData.get("productive_start_hour"));
  const productiveEndHour = Number(formData.get("productive_end_hour"));
  const studySessionDuration = Number(formData.get("study_session_duration"));

  await sql`
    INSERT INTO preferences (
      user_id, study_hours_per_day, break_duration, 
      productive_start_hour, productive_end_hour, study_session_duration
    )
    VALUES (
      ${userId}, ${studyHoursPerDay}, ${breakDuration}, 
      ${productiveStartHour}, ${productiveEndHour}, ${studySessionDuration}
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET
      study_hours_per_day = ${studyHoursPerDay},
      break_duration = ${breakDuration},
      productive_start_hour = ${productiveStartHour},
      productive_end_hour = ${productiveEndHour},
      study_session_duration = ${studySessionDuration}
  `;

  revalidatePath("/dashboard/settings");
  redirect("/dashboard/settings");
}

/* ============================================
   🧠 AUTO-GENERATE STUDY PLAN
============================================ */

export async function generateStudyPlan() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) throw new Error("Unauthorized");

  // This will be called from study-plan page
  // The actual scheduling logic is in scheduler.ts
  
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard/study-plan");
}
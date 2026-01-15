// app/dashboard/calendar/page.tsx
"use client";

import { useState, useEffect } from "react";
import Header from "@/app/ui/Header";
import CalendarView from "@/app/ui/CalendarView";
import ScheduleTable from "@/app/ui/ScheduleTable";
import Link from "next/link";

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedules();
  }, [currentMonth]);

const fetchSchedules = async () => {
  setLoading(true);

  const startDate = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  );

  const endDate = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  );

  try {
    const response = await fetch(
      `/api/schedules?start=${startDate.toISOString()}&end=${endDate.toISOString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // 🔴 STEP 1: cek status HTTP
    if (!response.ok) {
      // ambil response mentah (biasanya HTML error page)
      const text = await response.text();
      console.error("API ERROR /api/schedules:", {
        status: response.status,
        body: text,
      });

      throw new Error("Failed to fetch schedules");
    }

    // 🟢 STEP 2: parse JSON (aman karena response OK)
    const data = await response.json();

    // 🟢 STEP 3: validasi struktur data
    if (!data || !Array.isArray(data.schedules)) {
      console.warn("Invalid API response format:", data);
      setSchedules([]);
    } else {
      setSchedules(data.schedules);
    }
  } catch (error) {
    console.error("Fetch schedules failed:", error);
    setSchedules([]);
  } finally {
    setLoading(false);
  }
};


  const handleMonthChange = (newMonth: Date) => {
    setCurrentMonth(newMonth);
  };

  return (
    <div className="page">
      <Header
        title="Calendar"
        action={
          <Link href="/dashboard/calendar/new" className="btn-primary">
            + Add Event
          </Link>
        }
      />

      {loading ? (
        <div className="loading">Loading calendar...</div>
      ) : (
        <>
          <CalendarView
            schedules={schedules}
            currentMonth={currentMonth}
            onMonthChange={handleMonthChange}
          />

          <div className="content-box mt-4">
            <h2 className="box-title">Schedule List</h2>
            <ScheduleTable schedules={schedules} />
          </div>
        </>
      )}
    </div>
  );
}
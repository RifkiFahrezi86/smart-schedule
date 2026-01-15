// app/ui/CalendarView.tsx
"use client";

import { Schedule } from "@/app/lib/types";
import { useState } from "react";

type CalendarViewProps = {
  schedules: Schedule[];
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
};

export default function CalendarView({
  schedules,
  currentMonth,
  onMonthChange,
}: CalendarViewProps) {
  const [view, setView] = useState<"month" | "week">("month");

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const firstDay = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  ).getDay();

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const prevMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    onMonthChange(newDate);
  };

  const nextMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    onMonthChange(newDate);
  };

  const getSchedulesForDate = (day: number) => {
    const dateStr = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    ).toISOString().split('T')[0];

    return schedules.filter(s => {
      const schedDate = s.start_time.split('T')[0];
      return schedDate === dateStr;
    });
  };

  return (
    <div className="calendar-view">
      {/* Controls */}
      <div className="calendar-controls">
        <div className="month-nav">
          <button onClick={prevMonth} className="nav-btn">‹</button>
          <h2 className="month-title">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </h2>
          <button onClick={nextMonth} className="nav-btn">›</button>
        </div>

        <div className="view-switch">
          <button
            onClick={() => setView("month")}
            className={`view-btn ${view === "month" ? "active" : ""}`}
          >
            Month
          </button>
          <button
            onClick={() => setView("week")}
            className={`view-btn ${view === "week" ? "active" : ""}`}
          >
            Week
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid">
        {/* Header */}
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="day-header">
            {day}
          </div>
        ))}

        {/* Days */}
        {days.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="day-cell empty" />;
          }

          const daySchedules = getSchedulesForDate(day);
          const isToday =
            day === new Date().getDate() &&
            currentMonth.getMonth() === new Date().getMonth() &&
            currentMonth.getFullYear() === new Date().getFullYear();

          return (
            <div key={day} className={`day-cell ${isToday ? "today" : ""}`}>
              <div className="day-number">{day}</div>
              <div className="day-events">
                {daySchedules.map((sched) => (
                  <div
                    key={sched.id}
                    className="event"
                    style={{ backgroundColor: sched.color }}
                    title={sched.title}
                  >
                    <span className="event-title">{sched.title}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
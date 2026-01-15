// app/dashboard/study-plan/page.tsx
import { requireAuth } from "@/app/lib/auth";
import { getTasks, getSchedules, getPreferences } from "@/app/lib/db";
import { SmartScheduler } from "@/app/lib/scheduler";
import Header from "@/app/ui/Header";

export default async function StudyPlanPage() {
  const userId = await requireAuth();
  
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 30);

  const [tasks, schedules, preferences] = await Promise.all([
    getTasks(userId),
    getSchedules(userId, startDate, endDate),
    getPreferences(userId),
  ]);

  const scheduler = new SmartScheduler(schedules, tasks, preferences);
  const generatedSchedules = scheduler.generateStudySchedule(startDate, endDate);

  return (
    <div className="page">
      <Header title="Study Plan Generator" />

      <div className="content-box">
        <div className="study-plan-header">
          <div>
            <h2>Auto-Generated Study Plan</h2>
            <p>Based on your tasks and preferences</p>
          </div>
          <button className="btn-primary">Generate New Plan</button>
        </div>

        <div className="preferences-summary">
          <div className="pref-item">
            <span className="pref-label">Study Hours/Day:</span>
            <span className="pref-value">{preferences.study_hours_per_day}h</span>
          </div>
          <div className="pref-item">
            <span className="pref-label">Break Duration:</span>
            <span className="pref-value">{preferences.break_duration} min</span>
          </div>
          <div className="pref-item">
            <span className="pref-label">Productive Hours:</span>
            <span className="pref-value">
              {preferences.productive_start_hour}:00 - {preferences.productive_end_hour}:00
            </span>
          </div>
        </div>

        {generatedSchedules.length === 0 ? (
          <div className="empty-state">
            <p>No tasks to schedule</p>
            <p className="text-sm">Add tasks with deadlines to generate a study plan</p>
          </div>
        ) : (
          <div className="schedule-preview">
            <h3>Generated Sessions ({generatedSchedules.length})</h3>
            <div className="session-list">
              {generatedSchedules.slice(0, 10).map((sched) => {
                const start = new Date(sched.start_time);
                return (
                  <div key={sched.id} className="session-item">
                    <div
                      className="session-color"
                      style={{ backgroundColor: sched.color }}
                    />
                    <div className="session-info">
                      <h4>{sched.title}</h4>
                      <p>{start.toLocaleDateString()} at {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <span className="session-type">{sched.type}</span>
                  </div>
                );
              })}
            </div>
            {generatedSchedules.length > 10 && (
              <p className="text-center mt-4">
                ...and {generatedSchedules.length - 10} more sessions
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
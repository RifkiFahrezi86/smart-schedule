// app/dashboard/reports/page.tsx
import { requireAuth } from "@/app/lib/auth";
import { getWeeklySummary, getDashboardStats } from "@/app/lib/db";
import Header from "@/app/ui/Header";

export default async function ReportsPage() {
  const userId = await requireAuth();
  const weeklySummary = await getWeeklySummary(userId);
  const stats = await getDashboardStats(userId);

  const maxHours = Math.max(...weeklySummary.map(d => d.hours), 1);

  return (
    <div className="page">
      <Header title="Reports & Analytics" />

      <div className="content-box">
        <h2 className="box-title">Weekly Study Hours</h2>
        <div className="chart-container">
          {weeklySummary.length === 0 ? (
            <p className="empty-state">No study data yet</p>
          ) : (
            <div className="bar-chart">
              {weeklySummary.map((day) => {
                const heightPercent = (day.hours / maxHours) * 100;
                return (
                  <div key={day.day} className="bar-item">
                    <div className="bar-wrapper">
                      <div
                        className="bar"
                        style={{ height: `${heightPercent}%` }}
                      >
                        <span className="bar-value">{day.hours.toFixed(1)}h</span>
                      </div>
                    </div>
                    <span className="bar-label">{day.day.slice(0, 3)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="reports-grid">
        <div className="content-box">
          <h3 className="box-title">Study Statistics</h3>
          <div className="stats-list">
            <div className="stat-row">
              <span>Total Study Hours (This Week)</span>
              <strong>{stats.total_study_hours.toFixed(1)}h</strong>
            </div>
            <div className="stat-row">
              <span>Completed Tasks</span>
              <strong>{stats.completed_tasks}</strong>
            </div>
            <div className="stat-row">
              <span>Upcoming Deadlines</span>
              <strong>{stats.upcoming_deadlines}</strong>
            </div>
            <div className="stat-row">
              <span>Weekly Progress</span>
              <strong>{stats.weekly_progress}%</strong>
            </div>
          </div>
        </div>

        <div className="content-box">
          <h3 className="box-title">Productivity Tips</h3>
          <ul className="tips-list">
            <li>📚 Study in 50-minute focused sessions</li>
            <li>☕ Take 10-15 minute breaks between sessions</li>
            <li>🎯 Tackle difficult subjects when you're most alert</li>
            <li>📝 Review your notes within 24 hours</li>
            <li>💤 Get 7-8 hours of sleep for better retention</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
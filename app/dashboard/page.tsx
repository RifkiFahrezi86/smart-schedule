// app/dashboard/page.tsx
import { requireAuth } from "@/app/lib/auth";
import { getDashboardStats, getUpcomingTasks } from "@/app/lib/db";
import StatCard from "@/app/ui/StatCard";
import Header from "@/app/ui/Header";
import Link from "next/link";

export default async function DashboardPage() {
  const userId = await requireAuth();
  const stats = await getDashboardStats(userId);
  const upcomingTasks = await getUpcomingTasks(userId, 5);

  return (
    <div className="page">
      <Header title="Dashboard" />

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          title="Study Hours (This Week)"
          value={`${stats.total_study_hours.toFixed(1)}h`}
          icon="📚"
          color="#3b82f6"
        />
        <StatCard
          title="Completed Tasks"
          value={stats.completed_tasks}
          icon="✅"
          color="#10b981"
        />
        <StatCard
          title="Upcoming Deadlines"
          value={stats.upcoming_deadlines}
          icon="⏰"
          color="#f59e0b"
        />
        <StatCard
          title="Weekly Progress"
          value={`${stats.weekly_progress}%`}
          icon="📊"
          color="#8b5cf6"
        />
      </div>

      {/* Upcoming Tasks */}
      <div className="content-box">
        <div className="box-header">
          <h2>Upcoming Deadlines</h2>
          <Link href="/dashboard/tasks" className="btn-link">
            View All
          </Link>
        </div>

        {upcomingTasks.length === 0 ? (
          <p className="empty-state">No upcoming tasks</p>
        ) : (
          <div className="task-list-compact">
            {upcomingTasks.map((task) => (
              <div key={task.id} className="task-item-compact">
                <div className="task-info">
                  <h3>{task.title}</h3>
                  <p className="deadline">
                    Due: {new Date(task.deadline).toLocaleDateString()}
                  </p>
                </div>
                <span className={`priority-badge ${task.priority}`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link href="/dashboard/calendar" className="action-card">
          <span className="action-icon">📅</span>
          <span className="action-label">View Calendar</span>
        </Link>
        <Link href="/dashboard/tasks" className="action-card">
          <span className="action-icon">✅</span>
          <span className="action-label">Add Task</span>
        </Link>
        <Link href="/dashboard/study-plan" className="action-card">
          <span className="action-icon">🧠</span>
          <span className="action-label">Study Plan</span>
        </Link>
      </div>
    </div>
  );
}
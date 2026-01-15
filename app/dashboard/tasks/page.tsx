// app/dashboard/tasks/page.tsx
import { requireAuth } from "@/app/lib/auth";
import { getTasks } from "@/app/lib/db";
import Header from "@/app/ui/Header";
import TaskList from "@/app/ui/TaskList";
import Link from "next/link";

export default async function TasksPage() {
  const userId = await requireAuth();
  const tasks = await getTasks(userId);

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="page">
      <Header
        title="Tasks"
        action={
          <Link href="/dashboard/tasks/new" className="btn-primary">
            + Add Task
          </Link>
        }
      />

      <div className="tasks-container">
        <div className="content-box">
          <h2 className="box-title">
            Pending Tasks ({pendingTasks.length})
          </h2>
          <TaskList tasks={pendingTasks} />
        </div>

        <div className="content-box">
          <h2 className="box-title">
            Completed Tasks ({completedTasks.length})
          </h2>
          <TaskList tasks={completedTasks} />
        </div>
      </div>
    </div>
  );
}
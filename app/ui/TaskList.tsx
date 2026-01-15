// app/ui/TaskList.tsx
import { Task } from "@/app/lib/types";
import { toggleTaskComplete } from "@/app/lib/actions";

type TaskListProps = {
  tasks: Task[];
};

export default function TaskList({ tasks }: TaskListProps) {
  return (
    <div className="task-list">
      {tasks.length === 0 ? (
        <div className="empty-state">No tasks yet</div>
      ) : (
        tasks.map((task) => (
          <div key={task.id} className={`task-item ${task.completed ? "completed" : ""}`}>
            <form action={toggleTaskComplete.bind(null, task.id)}>
              <button type="submit" className="task-checkbox">
                {task.completed ? "✓" : ""}
              </button>
            </form>

            <div className="task-content">
              <div className="task-title">{task.title}</div>
              <div className="task-meta">
                <span className={`priority ${task.priority}`}>
                  {task.priority}
                </span>
                <span className="deadline">
                  Due: {new Date(task.deadline).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="task-actions">
              <a href={`/dashboard/tasks/${task.id}/edit`} title="Edit">
                ✏️
              </a>
              <a href={`/dashboard/tasks/${task.id}/delete`} title="Delete">
                🗑️
              </a>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
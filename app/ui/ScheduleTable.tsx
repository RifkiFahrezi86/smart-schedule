// app/ui/ScheduleTable.tsx
import { Schedule } from "@/app/lib/types";

type ScheduleTableProps = {
  schedules: Schedule[];
};

export default function ScheduleTable({ schedules }: ScheduleTableProps) {
  return (
    <div className="table-box">
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Title</th>
            <th>Date</th>
            <th>Time</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {schedules.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: "center" }}>
                No schedules
              </td>
            </tr>
          ) : (
            schedules.map((sched) => {
              const start = new Date(sched.start_time);
              const end = new Date(sched.end_time);
              
              return (
                <tr key={sched.id}>
                  <td>
                    <span 
                      className="badge" 
                      style={{ backgroundColor: sched.color }}
                    >
                      {sched.type}
                    </span>
                  </td>
                  <td>{sched.title}</td>
                  <td>{start.toLocaleDateString()}</td>
                  <td>
                    {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="actions">
                    <a href={`/dashboard/calendar/${sched.id}/edit`} title="Edit">
                      ✏️
                    </a>
                    <a href={`/dashboard/calendar/${sched.id}/delete`} title="Delete">
                      🗑️
                    </a>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
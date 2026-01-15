// app/ui/StatCard.tsx
type StatCardProps = {
  title: string;
  value: string | number;
  icon: string;
  color?: string;
};

export default function StatCard({ title, value, icon, color = "#3b82f6" }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ backgroundColor: color }}>
        {icon}
      </div>
      <div className="stat-content">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{title}</div>
      </div>
    </div>
  );
}
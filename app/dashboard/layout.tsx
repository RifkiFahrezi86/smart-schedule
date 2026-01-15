// app/dashboard/layout.tsx
import Sidebar from "@/app/ui/Sidebar";
import { requireAuth } from "@/app/lib/auth";
import "@/app/styles/dashboard.css";
import "@/app/styles/calendar.css";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
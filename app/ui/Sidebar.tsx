// app/ui/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutUser } from "@/app/lib/actions";

const menu = [
  {
    label: "Home",
    href: "/dashboard",
    icon: "🏠",
  },
  {
    label: "Calendar",
    href: "/dashboard/calendar",
    icon: "📅",
  },
  {
    label: "Tasks",
    href: "/dashboard/tasks",
    icon: "✅",
  },
  {
    label: "Study Plan",
    href: "/dashboard/study-plan",
    icon: "🧠",
  },
  {
    label: "Reports",
    href: "/dashboard/reports",
    icon: "📊",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: "⚙️",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">📚</span>
        <span className="brand-text">Smart Schedule</span>
      </div>

      <nav className="nav">
        {menu.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${active ? "active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <form action={logoutUser} className="logout-form">
        <button type="submit" className="logout-btn">
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </form>
    </aside>
  );
}
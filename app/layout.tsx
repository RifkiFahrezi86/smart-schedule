// app/layout.tsx
import "@/app/styles/globals.css";

export const metadata = {
  title: "Smart Schedule - AI-Powered Study Planner",
  description: "Manage your study time efficiently with smart scheduling",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
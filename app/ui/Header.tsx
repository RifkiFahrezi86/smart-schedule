// app/ui/Header.tsx
"use client";

type HeaderProps = {
  title: string;
  action?: React.ReactNode;
};

export default function Header({ title, action }: HeaderProps) {
  return (
    <header className="header">
      <h1 className="header-title">{title}</h1>
      {action && <div className="header-action">{action}</div>}
    </header>
  );
}
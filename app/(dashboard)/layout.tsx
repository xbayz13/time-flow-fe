"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Calendar,
  Sparkles,
  Settings,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Schedule" },
  { href: "/ai", icon: Sparkles, label: "AI Assistant" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-[#0c0c0f]">
        <aside className="w-64 border-r border-zinc-800/80 bg-zinc-950/50 flex flex-col fixed h-full">
          <div className="p-6 border-b border-zinc-800/80">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                <Clock className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight">Time Flow</span>
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {navItems.map(({ href, icon: Icon, label }) => (
              <NavLink key={href} href={href} icon={Icon}>
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-zinc-800/80">
            <LogoutButton />
          </div>
        </aside>

        <main className="flex-1 ml-64 min-h-screen">{children}</main>
      </div>
    </AuthGuard>
  );
}

function NavLink({
  href,
  icon: Icon,
  children,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/"
      ? pathname === "/"
      : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        isActive
          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
          : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
      }`}
    >
      <Icon className="w-5 h-5" />
      {children}
    </Link>
  );
}

function LogoutButton() {
  const { user, logout } = useAuth();
  return (
    <div className="space-y-2">
      <p className="text-xs text-zinc-500 truncate px-2">{user?.email}</p>
      <button
        onClick={logout}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
      >
        <LogOut className="w-5 h-5" />
        Keluar
      </button>
    </div>
  );
}

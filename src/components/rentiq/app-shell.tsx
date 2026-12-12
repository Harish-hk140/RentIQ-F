import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, Outlet, useLocation, useNavigate, type LinkProps } from "@tanstack/react-router";
import {
  Bell, Building2, CalendarClock, ChevronsLeft, ChevronsRight, Compass, CreditCard, FileText,
  Home, LayoutGrid, LogOut, Menu, MessageSquare, PlusSquare, Receipt, Search, Settings, User as UserIcon,
  Users, Wrench, KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { relTime } from "@/lib/format";
import { Logo, PageLoader, Person } from "./common";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverAnchor } from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

type NavItem = { to: NonNullable<LinkProps["to"]>; label: string; icon: typeof Home; exact?: boolean };

const NAV: Record<Role, NavItem[]> = {
  owner: [
    { to: "/owner", label: "Overview", icon: LayoutGrid, exact: true },
    { to: "/owner/properties", label: "My Properties", icon: Building2, exact: true },
    { to: "/owner/properties/new", label: "Add Property", icon: PlusSquare },
    { to: "/owner/tenants", label: "Tenants", icon: Users },
    { to: "/owner/rent", label: "Rent Management", icon: CalendarClock },
    { to: "/owner/payments", label: "Payment History", icon: Receipt },
    { to: "/owner/maintenance", label: "Maintenance Requests", icon: Wrench },
    { to: "/owner/agreements", label: "Rental Agreements", icon: FileText },
    { to: "/owner/messages", label: "Messages", icon: MessageSquare },
    { to: "/owner/notifications", label: "Notifications", icon: Bell },
    { to: "/owner/settings", label: "Settings", icon: Settings },
  ],
  tenant: [
    { to: "/tenant", label: "Overview", icon: LayoutGrid, exact: true },
    { to: "/tenant/explore", label: "Explore Properties", icon: Compass },
    { to: "/tenant/rental", label: "My Rental", icon: KeyRound },
    { to: "/tenant/pay", label: "Rent Payments", icon: CreditCard },
    { to: "/tenant/payments", label: "Payment History", icon: Receipt },
    { to: "/tenant/maintenance", label: "Maintenance Requests", icon: Wrench },
    { to: "/tenant/agreement", label: "Rental Agreement", icon: FileText },
    { to: "/tenant/messages", label: "Messages", icon: MessageSquare },
    { to: "/tenant/notifications", label: "Notifications", icon: Bell },
    { to: "/tenant/profile", label: "Profile", icon: UserIcon },
    { to: "/tenant/settings", label: "Settings", icon: Settings },
  ],
};

const LABELS: Record<string, string> = {
  owner: "Owner", tenant: "Tenant", properties: "My Properties", new: "Add Property", edit: "Edit",
  tenants: "Tenants", rent: "Rent Management", payments: "Payment History", maintenance: "Maintenance",
  agreements: "Rental Agreements", agreement: "Rental Agreement", messages: "Messages",
  notifications: "Notifications", settings: "Settings", explore: "Explore Properties", rental: "My Rental",
  pay: "Rent Payments", profile: "Profile",
};

export function AppShell({ role }: { role: Role }) {
  const { ready, user, logout, db, update } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (ready && (!user || user.role !== role)) {
      navigate({ to: "/login", search: { role } });
    }
  }, [ready, user, role, navigate]);

  useEffect(() => setMobileOpen(false), [pathname]);

  if (!ready || !user || user.role !== role) return <PageLoader />;

  const unread = db.notifications.filter((n) => n.userId === user.id && !n.read);
  const unreadMsgs = db.conversations.filter((c) => c.unreadFor.includes(user.id)).length;

  const doLogout = () => {
    logout();
    toast.success("You've been logged out");
    navigate({ to: "/login" });
  };

  const sidebar = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className={cn("flex h-16 items-center border-b border-sidebar-border px-4", collapsed && !isMobile && "justify-center px-0")}>
        {collapsed && !isMobile ? (
          <Link to={role === "owner" ? "/owner" : "/tenant"} className="grid size-8 place-items-center rounded-lg bg-brand font-display text-sm font-extrabold text-brand-foreground">R</Link>
        ) : (
          <Logo light to={role === "owner" ? "/owner" : "/tenant"} />
        )}
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {!collapsed || isMobile ? (
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">
            {role === "owner" ? "Owner Workspace" : "Tenant Space"}
          </p>
        ) : null}
        {NAV[role].map((item) => {
          const to = String(item.to);
          const active = item.exact ? pathname === to || pathname === to + "/" : pathname.startsWith(to);
          const badge = item.label === "Messages" ? unreadMsgs : item.label === "Notifications" ? unread.length : 0;
          return (
            <Link
              key={item.to}
              to={item.to}
              title={item.label}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                collapsed && !isMobile && "justify-center px-0",
              )}
            >
              {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand" />}
              <item.icon className="size-[18px] shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              {badge > 0 && (!collapsed || isMobile) && (
                <span className="ml-auto rounded-full bg-brand px-1.5 text-[11px] font-semibold text-brand-foreground">{badge}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={doLogout}
          className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground", collapsed && !isMobile && "justify-center px-0")}
        >
          <LogOut className="size-[18px]" />
          {(!collapsed || isMobile) && "Logout"}
        </button>
        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className={cn("mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground", collapsed && "justify-center px-0")}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronsRight className="size-[18px]" /> : <><ChevronsLeft className="size-[18px]" /> Collapse</>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-200 lg:block", collapsed ? "w-[72px]" : "w-64")}>
        {sidebar(false)}
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 border-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {sidebar(true)}
        </SheetContent>
      </Sheet>

      <div className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-[72px]" : "lg:pl-64")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-md p-2 hover:bg-accent lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <div className="hidden min-w-0 md:block">
            <p className="truncate text-sm font-semibold">Welcome back, {user.name.split(" ")[0]} 👋</p>
            <p className="text-xs text-muted-foreground">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <GlobalSearch role={role} />
            <NotificationBell role={role} />
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full p-0.5 pr-2 hover:bg-accent">
                <Avatar className="size-8">
                  {user.avatar && <AvatarImage src={user.avatar} alt={user.name} />}
                  <AvatarFallback className="bg-brand-soft text-xs font-semibold text-brand">{initials(user.name)}</AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium sm:inline">{user.name}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: role === "owner" ? "/owner/settings" : "/tenant/profile" })}>
                  <UserIcon /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: role === "owner" ? "/owner/settings" : "/tenant/settings" })}>
                  <Settings /> Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/" })}>
                  <Home /> Back to website
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={doLogout} className="text-destructive focus:text-destructive">
                  <LogOut /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Crumbs pathname={pathname} />
          <div key={pathname} className="animate-page">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );

  function NotificationBell({ role }: { role: Role }) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger className="relative rounded-full p-2 hover:bg-accent" aria-label="Notifications">
          <Bell className="size-5" />
          {unread.length > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger ring-2 ring-card" />}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 p-0">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            <button
              className="text-xs font-medium text-brand hover:underline"
              onClick={() => update((d) => ({ ...d, notifications: d.notifications.map((n) => (n.userId === user!.id ? { ...n, read: true } : n)) }))}
            >
              Mark all as read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {db.notifications.filter((n) => n.userId === user!.id).slice(0, 5).map((n) => (
              <div key={n.id} className={cn("border-b px-4 py-3 last:border-0", !n.read && "bg-brand-soft/50")}>
                <p className="text-sm font-medium">{n.title}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{relTime(n.at)}</p>
              </div>
            ))}
          </div>
          <Link to={role === "owner" ? "/owner/notifications" : "/tenant/notifications"} className="block border-t px-4 py-2.5 text-center text-sm font-medium text-brand hover:bg-accent">
            View all notifications
          </Link>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
}

function GlobalSearch({ role }: { role: Role }) {
  const { db, user } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s || !user) return [];
    const out: { label: string; sub: string; go: () => void; icon: ReactNode }[] = [];
    if (role === "owner") {
      db.properties.filter((p) => p.ownerId === user.id && (p.title + p.city).toLowerCase().includes(s)).slice(0, 4).forEach((p) =>
        out.push({ label: p.title, sub: `Property · ${p.city}`, icon: <Building2 className="size-4" />, go: () => navigate({ to: "/owner/properties/$id", params: { id: p.id } }) }),
      );
      db.tenants.filter((t) => t.ownerId === user.id && t.name.toLowerCase().includes(s)).slice(0, 4).forEach((t) =>
        out.push({ label: t.name, sub: `Tenant · ${t.email}`, icon: <Users className="size-4" />, go: () => navigate({ to: "/owner/tenants", search: { q: t.name } }) }),
      );
    } else {
      db.properties.filter((p) => p.status === "Available" && (p.title + p.city).toLowerCase().includes(s)).slice(0, 6).forEach((p) =>
        out.push({ label: p.title, sub: `${p.type} · ${p.city}`, icon: <Building2 className="size-4" />, go: () => navigate({ to: "/tenant/explore/$id", params: { id: p.id } }) }),
      );
    }
    return out;
  }, [q, db, user, role, navigate]);

  return (
    <Popover open={open && q.length > 0} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            placeholder={role === "owner" ? "Search properties, tenants…" : "Search properties…"}
            className="h-9 w-56 rounded-lg border bg-background pl-9 pr-3 text-sm outline-hidden transition-all focus:w-72 focus:border-brand focus:ring-3 focus:ring-brand/15 lg:w-64"
          />
        </div>
      </PopoverAnchor>
      <PopoverContent align="end" className="w-80 p-1" onOpenAutoFocus={(e) => e.preventDefault()}>
        {results.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">No results for “{q}”</p>
        ) : (
          results.map((r, i) => (
            <button key={i} onClick={() => { r.go(); setQ(""); setOpen(false); }} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-accent">
              <span className="grid size-8 place-items-center rounded-md bg-muted text-muted-foreground">{r.icon}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{r.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{r.sub}</span>
              </span>
            </button>
          ))
        )}
      </PopoverContent>
    </Popover>
  );
}

function Crumbs({ pathname }: { pathname: string }) {
  const { db } = useApp();
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        {parts.map((p, i) => {
          const href = "/" + parts.slice(0, i + 1).join("/");
          const label = LABELS[p] ?? db.properties.find((x) => x.id === p)?.title ?? p;
          const last = i === parts.length - 1;
          return (
            <span key={href} className="contents">
              <BreadcrumbItem>
                {last ? <BreadcrumbPage>{label}</BreadcrumbPage> : <BreadcrumbLink asChild><Link to={href as NonNullable<LinkProps["to"]>}>{i === 0 ? "Dashboard" : label}</Link></BreadcrumbLink>}
              </BreadcrumbItem>
              {!last && <BreadcrumbSeparator />}
            </span>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export { Person };

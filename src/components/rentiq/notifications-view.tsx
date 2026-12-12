import { useState } from "react";
import { Bell, CheckCheck, CreditCard, FileText, MessageSquare, Trash2, UserPlus, Wrench, AlertTriangle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import type { NotificationType } from "@/lib/types";
import { relTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState, FilterTabs, PageHeader } from "./common";
import { Button } from "@/components/ui/button";

const ICON: Record<NotificationType, { icon: typeof Bell; cls: string }> = {
  "Rent Payment Received": { icon: CreditCard, cls: "bg-success-soft text-success" },
  "Rent Payment Pending": { icon: Clock, cls: "bg-warning-soft text-warning" },
  "Rent Overdue": { icon: AlertTriangle, cls: "bg-danger-soft text-danger" },
  "New Maintenance Request": { icon: Wrench, cls: "bg-brand-soft text-brand" },
  "Maintenance Request Updated": { icon: Wrench, cls: "bg-brand-soft text-brand" },
  "Agreement Expiring": { icon: FileText, cls: "bg-warning-soft text-warning" },
  "New Tenant Added": { icon: UserPlus, cls: "bg-success-soft text-success" },
  "New Message": { icon: MessageSquare, cls: "bg-brand-soft text-brand" },
};

const FILTERS = ["All", "Unread", "Payments", "Maintenance", "Agreements", "Messages"] as const;
type F = (typeof FILTERS)[number];

export function NotificationsView() {
  const { db, user, update } = useApp();
  const [filter, setFilter] = useState<F>("All");
  const mine = db.notifications.filter((n) => n.userId === user!.id);
  const list = mine.filter((n) => {
    if (filter === "Unread") return !n.read;
    if (filter === "Payments") return n.type.startsWith("Rent");
    if (filter === "Maintenance") return n.type.includes("Maintenance");
    if (filter === "Agreements") return n.type === "Agreement Expiring" || n.type === "New Tenant Added";
    if (filter === "Messages") return n.type === "New Message";
    return true;
  });

  const set = (fn: (ns: typeof db.notifications) => typeof db.notifications) => update((d) => ({ ...d, notifications: fn(d.notifications) }));

  return (
    <div>
      <PageHeader
        title="Notifications"
        description={`${mine.filter((n) => !n.read).length} unread notifications`}
        actions={<Button variant="outline" onClick={() => { set((ns) => ns.map((n) => (n.userId === user!.id ? { ...n, read: true } : n))); toast.success("All notifications marked as read"); }}><CheckCheck /> Mark all as read</Button>}
      />
      <div className="mb-5"><FilterTabs value={filter} options={FILTERS} onChange={setFilter} /></div>
      {list.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" description="No notifications in this category." />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-card">
          {list.map((n) => {
            const I = ICON[n.type];
            return (
              <div key={n.id} className={cn("group flex items-start gap-4 border-b px-5 py-4 last:border-0", !n.read && "bg-brand-soft/40")}>
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", I.cls)}><I.icon className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{n.title}</p>
                    {!n.read && <span className="size-2 rounded-full bg-brand" />}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{n.type} · {relTime(n.at)}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => set((ns) => ns.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}>Mark as read</Button>
                  )}
                  <Button variant="ghost" size="icon" aria-label="Delete notification" onClick={() => { set((ns) => ns.filter((x) => x.id !== n.id)); toast.success("Notification deleted"); }}>
                    <Trash2 className="text-muted-foreground" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

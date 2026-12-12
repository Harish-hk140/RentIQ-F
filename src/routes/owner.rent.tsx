import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarClock } from "lucide-react";
import { useApp } from "@/lib/store";
import { useOwnerData } from "@/lib/selectors";
import { fmtDate, fmtMonth, inr, uid } from "@/lib/format";
import { EmptyState, FilterTabs, PageHeader, Panel, Person, StatCard, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Payment } from "@/lib/types";

type Filter = "All" | "Paid" | "Pending" | "Overdue" | "Partially Paid";
const FILTERS: Filter[] = ["All", "Paid", "Pending", "Overdue", "Partially Paid"];
const MONTHS = ["2026-09", "2026-10", "2026-11"];
type PayMethod = "UPI" | "Card" | "Net Banking" | "Cash" | "Bank Transfer";
const METHODS: PayMethod[] = ["UPI", "Card", "Net Banking", "Cash", "Bank Transfer"];

export const Route = createFileRoute("/owner/rent")({
  head: () => ({
    meta: [
      { title: "Rent Management — RentIQ" },
      { name: "description", content: "Track and manage rent collections." },
      { property: "og:title", content: "Rent Management — RentIQ" },
      { property: "og:description", content: "Track and manage rent collections." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { update } = useApp();
  const { payments, tenants, tenantById, propertyById } = useOwnerData();
  const [filter, setFilter] = useState<Filter>("All");
  const [month, setMonth] = useState("2026-11");
  const [recording, setRecording] = useState<Payment | null>(null);
  const [method, setMethod] = useState<PayMethod>("UPI");

  const monthPayments = payments.filter((p) => p.month === month);
  const list = monthPayments.filter((p) => filter === "All" || p.status === filter);

  const received = monthPayments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.paidAmount, 0);
  const pending = monthPayments.filter((p) => p.status !== "Paid").reduce((s, p) => s + (p.amount - p.paidAmount), 0);
  const overdueCount = monthPayments.filter((p) => p.status === "Overdue").length;

  const recordPayment = () => {
    if (!recording) return;
    const now = new Date().toISOString();
    update((d) => ({
      ...d,
      payments: d.payments.map((p) =>
        p.id === recording.id
          ? { ...p, status: "Paid" as const, paidAmount: p.amount, paidDate: now.slice(0, 10), method }
          : p,
      ),
      notifications: [
        {
          id: uid("n"),
          userId: recording.ownerId,
          type: "Rent Payment Received" as const,
          title: `Rent recorded for ${tenantById(recording.tenantId)?.name ?? "tenant"}`,
          body: `${inr(recording.amount)} for ${fmtMonth(recording.month)} via ${method}.`,
          at: now,
          read: false,
        },
        ...d.notifications,
      ],
    }));
    toast.success("Payment recorded", { description: `${fmtMonth(recording.month)} · ${inr(recording.amount)}` });
    setRecording(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rent Management"
        description={`Monthly rent overview — ${tenants.length} tenants`}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Received" value={inr(received)} icon={CalendarClock} tone="success" hint={fmtMonth(month)} />
        <StatCard label="Pending" value={inr(pending)} icon={CalendarClock} tone={pending > 0 ? "warning" : "muted"} hint={fmtMonth(month)} />
        <StatCard label="Overdue" value={overdueCount} icon={CalendarClock} tone={overdueCount > 0 ? "danger" : "muted"} />
        <StatCard label="Total tenants" value={tenants.length} icon={CalendarClock} tone="brand" />
      </div>

      {/* Month selector + filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {MONTHS.map((m) => (
            <button
              key={m}
              onClick={() => setMonth(m)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                month === m ? "border-brand bg-brand-soft text-brand" : "hover:bg-accent"
              }`}
            >
              {fmtMonth(m)}
            </button>
          ))}
        </div>
        <FilterTabs value={filter} options={FILTERS} onChange={setFilter} />
      </div>

      {list.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No records" description={`No ${filter === "All" ? "" : filter.toLowerCase() + " "}payments for ${fmtMonth(month)}.`} />
      ) : (
        <Panel bodyClassName="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Tenant</TableHead>
                <TableHead className="hidden md:table-cell">Property</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="hidden sm:table-cell">Due date</TableHead>
                <TableHead className="hidden lg:table-cell">Paid on</TableHead>
                <TableHead className="hidden lg:table-cell">Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((p) => {
                const t = tenantById(p.tenantId);
                const prop = propertyById(p.propertyId);
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Person name={t?.name ?? "—"} avatar={t?.avatar} sub={t?.email} size="sm" />
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-40 truncate text-sm text-muted-foreground">
                      {prop?.title}
                    </TableCell>
                    <TableCell className="font-semibold">{inr(p.amount)}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{fmtDate(p.dueDate)}</TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">{fmtDate(p.paidDate)}</TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">{p.method ?? "—"}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                    <TableCell>
                      {p.status !== "Paid" && (
                        <Button size="sm" variant="outline" onClick={() => { setRecording(p); setMethod("UPI"); }}>
                          Record
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Panel>
      )}

      {/* Record payment dialog */}
      <Dialog open={!!recording} onOpenChange={(o) => !o && setRecording(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
          </DialogHeader>
          {recording && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted px-4 py-3 text-sm">
                <p className="font-medium">{tenantById(recording.tenantId)?.name}</p>
                <p className="text-muted-foreground">{fmtMonth(recording.month)} · {inr(recording.amount)}</p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Payment method</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {METHODS.map((m) => (
                    <button
                      key={m}
                      onClick={() => setMethod(m)}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${method === m ? "border-brand bg-brand-soft text-brand" : "hover:bg-accent"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRecording(null)}>Cancel</Button>
            <Button onClick={recordPayment}>Mark as Paid</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

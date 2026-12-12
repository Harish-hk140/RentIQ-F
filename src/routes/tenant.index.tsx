import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CalendarClock, CreditCard, FileText, KeyRound, Wrench } from "lucide-react";
import { useTenantData } from "@/lib/selectors";
import { daysUntil, fmtDate, fmtMonth, inr } from "@/lib/format";
import { EmptyState, InfoRow, PageHeader, Panel, StatCard, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tenant/")({
  head: () => ({
    meta: [
      { title: "Overview — RentIQ" },
      { name: "description", content: "Your tenant overview in RentIQ." },
      { property: "og:title", content: "Overview — RentIQ" },
      { property: "og:description", content: "Your tenant overview in RentIQ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { tenant, property, payments, maintenance, agreement } = useTenantData();

  if (!tenant || !property) {
    return (
      <div>
        <PageHeader title="Overview" />
        <EmptyState
          icon={Building2}
          title="No active rental"
          description="You are not linked to any property yet. Explore available properties to get started."
          action={
            <Button asChild>
              <Link to="/tenant/explore">Explore Properties</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const cur = "2026-11";
  const latestPayment = payments[0];
  const pendingPayments = payments.filter((p) => p.status === "Pending" || p.status === "Overdue");
  const openMaintenance = maintenance.filter((m) => m.status !== "Resolved" && m.status !== "Rejected");
  const daysLeft = agreement ? daysUntil(agreement.endDate) : null;

  const viewAll = (to: string) => (
    <Link to={to as "/tenant"} className="flex items-center gap-1 text-xs font-medium text-brand hover:underline">
      View all <ArrowRight className="size-3" />
    </Link>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={`Welcome back! Here's a snapshot of your rental at ${property.title}.`}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Monthly Rent" value={inr(tenant.rent)} icon={CreditCard} tone="brand" />
        <StatCard
          label="Security Deposit"
          value={inr(tenant.deposit)}
          icon={CalendarClock}
          tone="muted"
        />
        <StatCard
          label="Pending Payments"
          value={pendingPayments.length}
          icon={CreditCard}
          tone={pendingPayments.length > 0 ? "warning" : "success"}
          hint={pendingPayments.length > 0 ? inr(pendingPayments.reduce((s, p) => s + p.amount - p.paidAmount, 0)) + " due" : "All clear"}
        />
        <StatCard
          label="Open Requests"
          value={openMaintenance.length}
          icon={Wrench}
          tone={openMaintenance.length > 0 ? "warning" : "success"}
          hint={openMaintenance.length > 0 ? "In progress" : "None open"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Property snapshot */}
        <Panel title="Your rental property" action={<Link to="/tenant/rental" className="flex items-center gap-1 text-xs font-medium text-brand hover:underline">Details <ArrowRight className="size-3" /></Link>}>
          <div className="mb-4 overflow-hidden rounded-lg">
            <img src={property.images[0]} alt={property.title} className="h-44 w-full object-cover" />
          </div>
          <div className="divide-y">
            <InfoRow label="Property" value={property.title} />
            <InfoRow label="Address" value={`${property.address}, ${property.city}`} />
            <InfoRow label="Type" value={property.type} />
            <InfoRow label="Furnishing" value={property.furnishing} />
            <InfoRow label="Lease start" value={fmtDate(tenant.startDate)} />
            {agreement && (
              <InfoRow label="Lease end" value={
                <span className={daysLeft !== null && daysLeft < 60 ? "text-warning font-semibold" : ""}>
                  {fmtDate(agreement.endDate)}{daysLeft !== null && daysLeft > 0 ? ` (${daysLeft}d left)` : ""}
                </span>
              } />
            )}
          </div>
        </Panel>

        {/* Recent payments */}
        <div className="space-y-6">
          <Panel title={`Payments — ${fmtMonth(cur)}`} action={viewAll("/tenant/payments")} bodyClassName="p-0">
            {payments.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">No payment records yet.</p>
            ) : (
              payments.slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{fmtMonth(p.month)}</p>
                    <p className="text-xs text-muted-foreground">Due {fmtDate(p.dueDate)}</p>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <p className="text-sm font-semibold">{inr(p.amount)}</p>
                      {p.paidDate && <p className="text-xs text-muted-foreground">Paid {fmtDate(p.paidDate)}</p>}
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))
            )}
          </Panel>

          {/* Agreement status */}
          {agreement && (
            <Panel title="Rental agreement" action={<Link to="/tenant/agreement" className="flex items-center gap-1 text-xs font-medium text-brand hover:underline">View <ArrowRight className="size-3" /></Link>}>
              <div className="divide-y">
                <InfoRow label="Agreement ID" value={agreement.id} />
                <InfoRow label="Status" value={<StatusBadge status={agreement.status} />} />
                <InfoRow label="End date" value={fmtDate(agreement.endDate)} />
                {daysLeft !== null && daysLeft < 90 && (
                  <InfoRow label="Days remaining" value={<span className="font-semibold text-warning">{daysLeft} days</span>} />
                )}
              </div>
            </Panel>
          )}
        </div>
      </div>

      {/* Maintenance summary */}
      {maintenance.length > 0 && (
        <Panel title="Recent maintenance requests" action={viewAll("/tenant/maintenance")} bodyClassName="p-0">
          {maintenance.slice(0, 4).map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{m.title}</p>
                <p className="truncate text-xs text-muted-foreground">{m.id} · {m.category}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusBadge status={m.priority} />
                <StatusBadge status={m.status} />
              </div>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}

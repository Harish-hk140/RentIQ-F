import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CheckCircle2, Home, Users, Wallet, Clock, ArrowRight } from "lucide-react";
import { useOwnerData } from "@/lib/selectors";
import { fmtDate, fmtMonth, inr } from "@/lib/format";
import { EmptyState, PageHeader, Panel, Person, StatCard, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/owner/")({
  head: () => ({
    meta: [
      { title: "Owner Overview — RentIQ" },
      { name: "description", content: "Snapshot of your properties, tenants and rent." },
      { property: "og:title", content: "Owner Overview — RentIQ" },
      { property: "og:description", content: "Snapshot of your properties, tenants and rent." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { properties, tenants, payments, maintenance, propertyById, tenantById } = useOwnerData();
  const cur = "2026-11";
  const received = payments.filter((p) => p.month === cur).reduce((s, p) => s + p.paidAmount, 0);
  const pending = payments.filter((p) => p.status !== "Paid");
  const recentTx = payments.filter((p) => p.paidDate).sort((a, b) => (b.paidDate ?? "").localeCompare(a.paidDate ?? "")).slice(0, 5);
  const viewAll = (to: string) => <Link to={to as "/owner"} className="flex items-center gap-1 text-xs font-medium text-brand hover:underline">View all <ArrowRight className="size-3" /></Link>;

  if (properties.length === 0)
    return (
      <div>
        <PageHeader title="Overview" />
        <EmptyState icon={Building2} title="Add your first property" description="List a property to start managing tenants and rent." action={<Button asChild><Link to="/owner/properties/new">Add Property</Link></Button>} />
      </div>
    );

  return (
    <div className="space-y-6">
      <PageHeader title="Overview" description={`Here's what's happening across your portfolio in ${fmtMonth(cur)}.`} actions={<Button asChild><Link to="/owner/properties/new">Add Property</Link></Button>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Properties" value={properties.length} icon={Building2} />
        <StatCard label="Occupied" value={properties.filter((p) => p.status === "Occupied").length} icon={Home} tone="brand" />
        <StatCard label="Available" value={properties.filter((p) => p.status === "Available").length} icon={CheckCircle2} tone="success" />
        <StatCard label="Total Tenants" value={tenants.length} icon={Users} tone="muted" />
        <StatCard label="Rent Received" value={inr(received)} icon={Wallet} tone="success" hint="This month" />
        <StatCard label="Pending Payments" value={pending.length} icon={Clock} tone="warning" hint={inr(pending.reduce((s, p) => s + p.amount - p.paidAmount, 0)) + " due"} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recent rent transactions" action={viewAll("/owner/payments")} bodyClassName="p-0">
          {recentTx.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0">
              <Person name={tenantById(p.tenantId)?.name ?? "—"} avatar={tenantById(p.tenantId)?.avatar} sub={`${propertyById(p.propertyId)?.title} · ${fmtDate(p.paidDate)}`} size="sm" />
              <div className="text-right"><p className="text-sm font-semibold">{inr(p.paidAmount)}</p><p className="text-xs text-muted-foreground">{p.method}</p></div>
            </div>
          ))}
        </Panel>
        <Panel title="Pending rent payments" action={viewAll("/owner/rent")} bodyClassName="p-0">
          {pending.length === 0 ? <p className="p-5 text-sm text-muted-foreground">All rent collected 🎉</p> : pending.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0">
              <Person name={tenantById(p.tenantId)?.name ?? "—"} avatar={tenantById(p.tenantId)?.avatar} sub={`${fmtMonth(p.month)} · due ${fmtDate(p.dueDate)}`} size="sm" />
              <div className="flex items-center gap-3"><p className="text-sm font-semibold">{inr(p.amount - p.paidAmount)}</p><StatusBadge status={p.status} /></div>
            </div>
          ))}
        </Panel>
        <Panel title="Recent maintenance requests" action={viewAll("/owner/maintenance")} bodyClassName="p-0">
          {maintenance.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0">
              <div className="min-w-0"><p className="truncate text-sm font-medium">{m.title}</p><p className="truncate text-xs text-muted-foreground">{m.id} · {propertyById(m.propertyId)?.title} · {m.category}</p></div>
              <StatusBadge status={m.status} />
            </div>
          ))}
        </Panel>
        <Panel title="Recently added properties" action={viewAll("/owner/properties")} bodyClassName="p-0">
          {properties.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((p) => (
            <Link key={p.id} to="/owner/properties/$id" params={{ id: p.id }} className="flex items-center gap-3 border-b px-5 py-3 last:border-0 hover:bg-accent">
              <img src={p.images[0]} alt="" className="size-12 rounded-lg object-cover" loading="lazy" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{p.title}</p><p className="truncate text-xs text-muted-foreground">{p.city} · {inr(p.rent)}/mo</p></div>
              <StatusBadge status={p.status} />
            </Link>
          ))}
        </Panel>
      </div>
    </div>
  );
}

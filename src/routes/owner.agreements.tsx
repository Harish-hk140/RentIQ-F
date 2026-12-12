import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { useOwnerData } from "@/lib/selectors";
import { daysUntil, fmtDate, inr } from "@/lib/format";
import { EmptyState, FilterTabs, InfoRow, PageHeader, Panel, Person, StatCard, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Agreement } from "@/lib/types";

type Filter = "All" | "Active" | "Expiring Soon" | "Expired" | "Draft";
const FILTERS: Filter[] = ["All", "Active", "Expiring Soon", "Expired", "Draft"];

export const Route = createFileRoute("/owner/agreements")({
  validateSearch: (s: Record<string, unknown>): { tenant?: string } =>
    typeof s["tenant"] === "string" ? { tenant: s["tenant"] } : {},
  head: () => ({
    meta: [
      { title: "Rental Agreements — RentIQ" },
      { name: "description", content: "Manage rental agreements for all your properties." },
      { property: "og:title", content: "Rental Agreements — RentIQ" },
      { property: "og:description", content: "Manage rental agreements for all your properties." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { update } = useApp();
  const { agreements, tenantById, propertyById } = useOwnerData();
  const search = Route.useSearch();
  const [filter, setFilter] = useState<Filter>(
    search.tenant ? "All" : "All",
  );
  const [selected, setSelected] = useState<Agreement | null>(null);

  const list = agreements
    .slice()
    .sort((a, b) => a.endDate.localeCompare(b.endDate))
    .filter((a) => {
      if (filter !== "All" && a.status !== filter) return false;
      if (search.tenant && a.tenantId !== search.tenant) return false;
      return true;
    });

  const approve = (a: Agreement) => {
    update((d) => ({
      ...d,
      agreements: d.agreements.map((x) =>
        x.id === a.id
          ? {
              ...x,
              renewalRequested: false,
              startDate: a.endDate,
              endDate: (() => {
                const d2 = new Date(a.endDate);
                d2.setFullYear(d2.getFullYear() + 1);
                return d2.toISOString().slice(0, 10);
              })(),
              status: "Active" as const,
            }
          : x,
      ),
    }));
    toast.success("Renewal approved — lease extended by 1 year");
    setSelected(null);
  };

  const expire = (a: Agreement) => {
    update((d) => ({
      ...d,
      agreements: d.agreements.map((x) => x.id === a.id ? { ...x, status: "Expired" as const } : x),
      properties: d.properties.map((p) =>
        p.id === a.propertyId ? (() => { const { tenantId: _o, ...rest } = p; void _o; return { ...rest, status: "Available" as const }; })() : p,
      ),
    }));
    toast.success("Agreement expired — property marked Available");
    setSelected(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rental Agreements"
        description={`${agreements.length} agreement${agreements.length !== 1 ? "s" : ""} across your properties`}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Active" value={agreements.filter((a) => a.status === "Active").length} icon={FileText} tone="success" />
        <StatCard label="Expiring Soon" value={agreements.filter((a) => a.status === "Expiring Soon").length} icon={FileText} tone="warning" />
        <StatCard label="Expired" value={agreements.filter((a) => a.status === "Expired").length} icon={FileText} tone="danger" />
        <StatCard label="Draft" value={agreements.filter((a) => a.status === "Draft").length} icon={FileText} tone="muted" />
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <FilterTabs value={filter} options={FILTERS} onChange={setFilter} />
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{list.length}</span> agreement{list.length !== 1 ? "s" : ""}
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={FileText} title="No agreements" description="Agreements are created automatically when you add a tenant." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => {
            const tenant = tenantById(a.tenantId);
            const prop = propertyById(a.propertyId);
            const daysLeft = daysUntil(a.endDate);
            const expiring = daysLeft < 60 && daysLeft > 0;

            return (
              <Panel key={a.id} className="relative">
                <div className="mb-4 flex items-start justify-between gap-2">
                  <StatusBadge status={a.status} />
                  {a.renewalRequested && (
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                      Renewal requested
                    </span>
                  )}
                </div>
                {tenant && <Person name={tenant.name} avatar={tenant.avatar} sub={prop?.title} />}
                <div className="mt-4 divide-y">
                  <InfoRow label="Agreement ID" value={<span className="font-mono text-xs">{a.id}</span>} />
                  <InfoRow label="Start" value={fmtDate(a.startDate)} />
                  <InfoRow label="End" value={
                    <span className={expiring ? "font-semibold text-warning" : ""}>
                      {fmtDate(a.endDate)}
                    </span>
                  } />
                  {expiring && (
                    <InfoRow label="Days left" value={<span className="font-semibold text-warning">{daysLeft}d</span>} />
                  )}
                  <InfoRow label="Rent" value={inr(a.rent)} />
                  <InfoRow label="Deposit" value={inr(a.deposit)} />
                </div>
                {a.documentName && (
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-brand">
                    <FileText className="size-3.5" /> {a.documentName}
                  </div>
                )}
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelected(a)}>
                    Details
                  </Button>
                  {a.renewalRequested && (
                    <Button size="sm" onClick={() => approve(a)}>
                      <RefreshCw className="size-3.5" /> Approve
                    </Button>
                  )}
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Agreement — {selected.id}</DialogTitle>
              </DialogHeader>
              {(() => {
                const tenant = tenantById(selected.tenantId);
                const prop = propertyById(selected.propertyId);
                return (
                  <>
                    {tenant && <Person name={tenant.name} avatar={tenant.avatar} sub={prop?.title} />}
                    <div className="divide-y">
                      <InfoRow label="Status" value={<StatusBadge status={selected.status} />} />
                      <InfoRow label="Start date" value={fmtDate(selected.startDate)} />
                      <InfoRow label="End date" value={fmtDate(selected.endDate)} />
                      <InfoRow label="Monthly rent" value={inr(selected.rent)} />
                      <InfoRow label="Security deposit" value={inr(selected.deposit)} />
                      {selected.documentName && (
                        <InfoRow label="Document" value={
                          <span className="flex items-center gap-1 text-brand text-xs">
                            <FileText className="size-3.5" /> {selected.documentName}
                          </span>
                        } />
                      )}
                      {selected.renewalRequested && (
                        <InfoRow label="Renewal" value={<StatusBadge status="Pending Owner Approval" />} />
                      )}
                    </div>
                    <DialogFooter className="gap-2">
                      {selected.renewalRequested && (
                        <Button onClick={() => approve(selected)}>
                          <RefreshCw className="size-4" /> Approve Renewal
                        </Button>
                      )}
                      {(selected.status === "Active" || selected.status === "Expiring Soon") && (
                        <Button variant="destructive" onClick={() => expire(selected)}>
                          Expire Agreement
                        </Button>
                      )}
                      <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
                    </DialogFooter>
                  </>
                );
              })()}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

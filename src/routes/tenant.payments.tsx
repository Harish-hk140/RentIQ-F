import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Receipt } from "lucide-react";
import { useTenantData } from "@/lib/selectors";
import { fmtDate, fmtMonth, inr } from "@/lib/format";
import { EmptyState, FilterTabs, PageHeader, Panel, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Filter = "All" | "Paid" | "Pending" | "Overdue" | "Partially Paid";
const FILTERS: Filter[] = ["All", "Paid", "Pending", "Overdue", "Partially Paid"];

export const Route = createFileRoute("/tenant/payments")({
  head: () => ({
    meta: [
      { title: "Payment History — RentIQ" },
      { name: "description", content: "Your full payment history in RentIQ." },
      { property: "og:title", content: "Payment History — RentIQ" },
      { property: "og:description", content: "Your full payment history in RentIQ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tenant, property, payments } = useTenantData();
  const [filter, setFilter] = useState<Filter>("All");

  if (!tenant || !property) {
    return (
      <div>
        <PageHeader title="Payment History" />
        <EmptyState
          icon={Building2}
          title="No active rental"
          description="Payment history will appear here once you have an active tenancy."
          action={<Button asChild><Link to="/tenant/explore">Explore Properties</Link></Button>}
        />
      </div>
    );
  }

  const list = payments.filter((p) => filter === "All" || p.status === filter);
  const totalPaid = payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.paidAmount, 0);
  const totalPending = payments.filter((p) => p.status !== "Paid").reduce((s, p) => s + (p.amount - p.paidAmount), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description={`${payments.length} payment record${payments.length !== 1 ? "s" : ""} for ${property.title}`}
      />

      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Total paid</p>
          <p className="mt-1 text-xl font-bold text-success">{inr(totalPaid)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Outstanding</p>
          <p className={`mt-1 text-xl font-bold ${totalPending > 0 ? "text-warning" : "text-muted-foreground"}`}>{inr(totalPending)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Monthly rent</p>
          <p className="mt-1 text-xl font-bold">{inr(tenant.rent)}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <FilterTabs value={filter} options={FILTERS} onChange={setFilter} />
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{list.length}</span> record{list.length !== 1 ? "s" : ""}
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Receipt} title="No records" description="No payments match the selected filter." />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Month</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="hidden sm:table-cell">Paid amount</TableHead>
                <TableHead className="hidden md:table-cell">Due date</TableHead>
                <TableHead className="hidden md:table-cell">Paid on</TableHead>
                <TableHead className="hidden lg:table-cell">Method</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-medium">{fmtMonth(p.month)}</p>
                    <p className="text-xs text-muted-foreground">{p.txnId}</p>
                  </TableCell>
                  <TableCell>{inr(p.amount)}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {p.paidAmount > 0 ? inr(p.paidAmount) : "—"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{fmtDate(p.dueDate)}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{fmtDate(p.paidDate)}</TableCell>
                  <TableCell className="hidden lg:table-cell text-muted-foreground">{p.method ?? "—"}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

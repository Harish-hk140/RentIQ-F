import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Receipt } from "lucide-react";
import { useOwnerData } from "@/lib/selectors";
import { fmtDate, fmtMonth, inr } from "@/lib/format";
import { EmptyState, FilterTabs, PageHeader, Panel, Person, StatCard, StatusBadge } from "@/components/rentiq/common";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Filter = "All" | "Paid" | "Pending" | "Overdue" | "Partially Paid";
const FILTERS: Filter[] = ["All", "Paid", "Pending", "Overdue", "Partially Paid"];

export const Route = createFileRoute("/owner/payments")({
  head: () => ({
    meta: [
      { title: "Payment History — RentIQ" },
      { name: "description", content: "Full payment history across all properties." },
      { property: "og:title", content: "Payment History — RentIQ" },
      { property: "og:description", content: "Full payment history across all properties." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { payments, tenantById, propertyById } = useOwnerData();
  const [filter, setFilter] = useState<Filter>("All");

  const sorted = [...payments].sort((a, b) => (b.paidDate ?? b.dueDate).localeCompare(a.paidDate ?? a.dueDate));
  const list = sorted.filter((p) => filter === "All" || p.status === filter);

  const totalReceived = payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.paidAmount, 0);
  const totalPending = payments.filter((p) => p.status !== "Paid").reduce((s, p) => s + (p.amount - p.paidAmount), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description={`${payments.length} transaction${payments.length !== 1 ? "s" : ""} across all properties`}
      />

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total received" value={inr(totalReceived)} icon={Receipt} tone="success" />
        <StatCard label="Outstanding" value={inr(totalPending)} icon={Receipt} tone={totalPending > 0 ? "warning" : "muted"} />
        <StatCard label="Paid" value={payments.filter((p) => p.status === "Paid").length} icon={Receipt} tone="success" />
        <StatCard label="Overdue" value={payments.filter((p) => p.status === "Overdue").length} icon={Receipt} tone="danger" />
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <FilterTabs value={filter} options={FILTERS} onChange={setFilter} />
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{list.length}</span> record{list.length !== 1 ? "s" : ""}
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Receipt} title="No records" description="No payments match the selected filter." />
      ) : (
        <Panel bodyClassName="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Tenant</TableHead>
                <TableHead className="hidden md:table-cell">Property</TableHead>
                <TableHead>Month</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="hidden sm:table-cell">Paid on</TableHead>
                <TableHead className="hidden lg:table-cell">Method</TableHead>
                <TableHead className="hidden xl:table-cell">Txn ID</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((p) => {
                const t = tenantById(p.tenantId);
                const prop = propertyById(p.propertyId);
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Person name={t?.name ?? "—"} avatar={t?.avatar} size="sm" />
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-40 truncate text-sm text-muted-foreground">
                      {prop?.title}
                    </TableCell>
                    <TableCell className="text-sm">{fmtMonth(p.month)}</TableCell>
                    <TableCell>
                      <span className="font-semibold">{inr(p.paidAmount > 0 ? p.paidAmount : p.amount)}</span>
                      {p.status === "Partially Paid" && (
                        <span className="ml-1 text-xs text-muted-foreground">/ {inr(p.amount)}</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{fmtDate(p.paidDate)}</TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">{p.method ?? "—"}</TableCell>
                    <TableCell className="hidden xl:table-cell font-mono text-xs text-muted-foreground">{p.txnId}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Panel>
      )}
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CheckCircle2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { useTenantData } from "@/lib/selectors";
import { fmtDate, fmtMonth, inr, uid } from "@/lib/format";
import { EmptyState, InfoRow, PageHeader, Panel, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";

type PayMethod = "UPI" | "Card" | "Net Banking" | "Cash" | "Bank Transfer";
const METHODS: PayMethod[] = ["UPI", "Card", "Net Banking", "Bank Transfer"];

export const Route = createFileRoute("/tenant/pay")({
  head: () => ({
    meta: [
      { title: "Rent Payments — RentIQ" },
      { name: "description", content: "Pay your rent in RentIQ." },
      { property: "og:title", content: "Rent Payments — RentIQ" },
      { property: "og:description", content: "Pay your rent in RentIQ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { update, user } = useApp();
  const { tenant, property, payments, owner } = useTenantData();
  const [method, setMethod] = useState<PayMethod>("UPI");
  const [paying, setPaying] = useState<string | null>(null);

  if (!tenant || !property) {
    return (
      <div>
        <PageHeader title="Rent Payments" />
        <EmptyState
          icon={Building2}
          title="No active rental"
          description="You need an active tenancy to make payments."
          action={<Button asChild><Link to="/tenant/explore">Explore Properties</Link></Button>}
        />
      </div>
    );
  }

  const due = payments.filter((p) => p.status === "Pending" || p.status === "Overdue" || p.status === "Partially Paid");
  const recent = payments.filter((p) => p.status === "Paid").slice(0, 3);

  const pay = (payId: string, amount: number) => {
    setPaying(payId);
    // Simulate a slight delay for realism
    setTimeout(() => {
      const now = new Date().toISOString();
      update((d) => ({
        ...d,
        payments: d.payments.map((p) =>
          p.id === payId
            ? { ...p, status: "Paid" as const, paidAmount: amount, paidDate: now.slice(0, 10), method }
            : p,
        ),
        notifications: [
          {
            id: uid("n"),
            userId: tenant.ownerId,
            type: "Rent Payment Received" as const,
            title: `Rent received from ${tenant.name}`,
            body: `${inr(amount)} paid via ${method}.`,
            at: now,
            read: false,
          },
          ...d.notifications,
        ],
      }));
      toast.success("Payment successful!", {
        description: `${inr(amount)} paid via ${method}.`,
      });
      setPaying(null);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rent Payments"
        description={`Paying for ${property.title} · ${inr(tenant.rent)}/month`}
      />

      {/* Payment method selector */}
      <Panel title="Payment method">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {METHODS.map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 text-sm font-medium transition-colors ${
                method === m
                  ? "border-brand bg-brand-soft text-brand"
                  : "border-border hover:border-brand/40 hover:bg-accent"
              }`}
            >
              <CreditCard className="size-5" />
              {m}
            </button>
          ))}
        </div>
      </Panel>

      {/* Due / pending payments */}
      {due.length > 0 ? (
        <Panel title="Pending payments" bodyClassName="p-0">
          {due.map((p) => {
            const outstanding = p.amount - p.paidAmount;
            const isProcessing = paying === p.id;
            return (
              <div key={p.id} className="flex items-center justify-between gap-4 border-b px-5 py-4 last:border-0">
                <div>
                  <p className="font-medium">{fmtMonth(p.month)}</p>
                  <p className="text-xs text-muted-foreground">Due {fmtDate(p.dueDate)}</p>
                  {p.status === "Partially Paid" && (
                    <p className="text-xs text-muted-foreground">Already paid {inr(p.paidAmount)}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-semibold">{inr(outstanding)}</p>
                    <StatusBadge status={p.status} />
                  </div>
                  <Button
                    size="sm"
                    onClick={() => pay(p.id, outstanding)}
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing…" : `Pay ${inr(outstanding)}`}
                  </Button>
                </div>
              </div>
            );
          })}
        </Panel>
      ) : (
        <Panel>
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <CheckCircle2 className="size-10 text-success" />
            <p className="text-base font-semibold">All payments are up to date!</p>
            <p className="text-sm text-muted-foreground">Nothing is due right now.</p>
          </div>
        </Panel>
      )}

      {/* Recent paid */}
      {recent.length > 0 && (
        <Panel title="Recent payments" bodyClassName="p-0">
          {recent.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0">
              <div>
                <p className="text-sm font-medium">{fmtMonth(p.month)}</p>
                <p className="text-xs text-muted-foreground">Paid {fmtDate(p.paidDate)} · {p.method}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm font-semibold">{inr(p.paidAmount)}</p>
                <StatusBadge status={p.status} />
              </div>
            </div>
          ))}
        </Panel>
      )}

      {/* Summary card */}
      <Panel title="Tenancy summary">
        <div className="divide-y">
          <InfoRow label="Property" value={property.title} />
          {owner && <InfoRow label="Owner" value={owner.name} />}
          <InfoRow label="Monthly rent" value={inr(tenant.rent)} />
          <InfoRow label="Security deposit" value={inr(tenant.deposit)} />
          <InfoRow label="Total paid this tenancy" value={inr(payments.reduce((s, p) => s + p.paidAmount, 0))} />
        </div>
      </Panel>
    </div>
  );
}

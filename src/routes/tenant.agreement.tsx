import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, FileText, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { useTenantData } from "@/lib/selectors";
import { daysUntil, fmtDate, inr } from "@/lib/format";
import { EmptyState, InfoRow, PageHeader, Panel, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tenant/agreement")({
  head: () => ({
    meta: [
      { title: "Rental Agreement — RentIQ" },
      { name: "description", content: "View your rental agreement details." },
      { property: "og:title", content: "Rental Agreement — RentIQ" },
      { property: "og:description", content: "View your rental agreement details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { update } = useApp();
  const { tenant, property, agreement, owner } = useTenantData();

  if (!tenant || !property || !agreement) {
    return (
      <div>
        <PageHeader title="Rental Agreement" />
        <EmptyState
          icon={FileText}
          title="No agreement found"
          description="Your rental agreement will appear here once it's created by your owner."
          action={<Button asChild><Link to="/tenant/explore">Explore Properties</Link></Button>}
        />
      </div>
    );
  }

  const daysLeft = daysUntil(agreement.endDate);
  const expiring = daysLeft < 60 && daysLeft > 0;
  const expired = daysLeft <= 0;

  const requestRenewal = () => {
    if (agreement.renewalRequested) { toast.info("Renewal already requested."); return; }
    update((d) => ({
      ...d,
      agreements: d.agreements.map((a) => a.id === agreement.id ? { ...a, renewalRequested: true } : a),
    }));
    toast.success("Renewal request sent to your owner.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rental Agreement"
        description={`${agreement.id} — ${property.title}`}
        actions={
          agreement.renewalRequested ? (
            <Button variant="outline" disabled><RefreshCw className="mr-2 size-4" /> Renewal Requested</Button>
          ) : (expiring || expired) ? (
            <Button onClick={requestRenewal}><RefreshCw className="mr-2 size-4" /> Request Renewal</Button>
          ) : undefined
        }
      />

      {/* Status alert */}
      {expiring && (
        <div className="rounded-xl border border-warning/40 bg-warning-soft px-5 py-4 text-sm text-warning">
          <span className="font-semibold">Your lease expires in {daysLeft} days</span> ({fmtDate(agreement.endDate)}). Contact your owner or request a renewal to continue.
        </div>
      )}
      {expired && (
        <div className="rounded-xl border border-danger/40 bg-danger-soft px-5 py-4 text-sm text-danger">
          <span className="font-semibold">Your lease has expired.</span> Contact your owner to renew or vacate.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Agreement details */}
        <Panel title="Agreement details">
          <div className="divide-y">
            <InfoRow label="Agreement ID" value={<span className="font-mono text-xs">{agreement.id}</span>} />
            <InfoRow label="Status" value={<StatusBadge status={agreement.status} />} />
            <InfoRow label="Start date" value={fmtDate(agreement.startDate)} />
            <InfoRow label="End date" value={
              <span className={expiring ? "font-semibold text-warning" : expired ? "font-semibold text-danger" : ""}>
                {fmtDate(agreement.endDate)}
              </span>
            } />
            {daysLeft > 0 && (
              <InfoRow label="Days remaining" value={
                <span className={expiring ? "font-semibold text-warning" : "font-semibold"}>
                  {daysLeft} days
                </span>
              } />
            )}
            <InfoRow label="Monthly rent" value={inr(agreement.rent)} />
            <InfoRow label="Security deposit" value={inr(agreement.deposit)} />
            {agreement.documentName && (
              <InfoRow label="Document" value={
                <span className="flex items-center gap-1 text-brand text-xs font-medium">
                  <FileText className="size-3.5" /> {agreement.documentName}
                </span>
              } />
            )}
            {agreement.renewalRequested && (
              <InfoRow label="Renewal" value={<StatusBadge status="Pending Owner Approval" />} />
            )}
          </div>
        </Panel>

        {/* Property and owner */}
        <div className="space-y-6">
          <Panel title="Rented property">
            <div className="mb-3 overflow-hidden rounded-lg">
              <img src={property.images[0]} alt={property.title} className="h-36 w-full object-cover" />
            </div>
            <div className="divide-y">
              <InfoRow label="Property" value={property.title} />
              <InfoRow label="Address" value={`${property.city}, ${property.state}`} />
              <InfoRow label="Type" value={property.type} />
              <InfoRow label="Area" value={`${property.sqft} sq.ft`} />
            </div>
          </Panel>

          {owner && (
            <Panel title="Owner details">
              <div className="divide-y">
                <InfoRow label="Name" value={owner.name} />
                <InfoRow label="Email" value={owner.email} />
                <InfoRow label="Phone" value={owner.phone} />
              </div>
              <div className="mt-4">
                <Button asChild variant="outline" className="w-full">
                  <Link to="/tenant/messages">Message Owner</Link>
                </Button>
              </div>
            </Panel>
          )}
        </div>
      </div>

      {/* Document placeholder */}
      {agreement.documentName && (
        <Panel title="Lease document">
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="grid size-14 place-items-center rounded-xl bg-brand-soft">
              <FileText className="size-7 text-brand" />
            </div>
            <p className="font-semibold">{agreement.documentName}</p>
            <p className="text-sm text-muted-foreground">Document preview is not available in demo mode.</p>
            <Button variant="outline" disabled>Download PDF</Button>
          </div>
        </Panel>
      )}
    </div>
  );
}

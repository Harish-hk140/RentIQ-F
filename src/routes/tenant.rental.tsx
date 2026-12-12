import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, MapPin, MessageSquare } from "lucide-react";
import { useTenantData } from "@/lib/selectors";
import { daysUntil, fmtDate, inr } from "@/lib/format";
import { EmptyState, InfoRow, PageHeader, Panel, Person, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tenant/rental")({
  head: () => ({
    meta: [
      { title: "My Rental — RentIQ" },
      { name: "description", content: "Details of your current rental." },
      { property: "og:title", content: "My Rental — RentIQ" },
      { property: "og:description", content: "Details of your current rental." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tenant, property, owner, agreement } = useTenantData();

  if (!tenant || !property) {
    return (
      <div>
        <PageHeader title="My Rental" />
        <EmptyState
          icon={Building2}
          title="No active rental"
          description="You are not linked to any property yet."
          action={<Button asChild><Link to="/tenant/explore">Explore Properties</Link></Button>}
        />
      </div>
    );
  }

  const daysLeft = agreement ? daysUntil(agreement.endDate) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Rental"
        description="All details about your current property and tenancy."
      />

      {/* Hero image */}
      <div className="overflow-hidden rounded-xl border shadow-card">
        <img src={property.images[0]} alt={property.title} className="h-56 w-full object-cover sm:h-72" />
        {property.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto p-3">
            {property.images.slice(1).map((src, i) => (
              <img key={i} src={src} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Property details */}
        <Panel title="Property details">
          <div className="mb-4 flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>{property.address}, {property.city}, {property.state} — {property.pin}</span>
          </div>
          <div className="divide-y">
            <InfoRow label="Property title" value={property.title} />
            <InfoRow label="Type" value={property.type} />
            <InfoRow label="Bedrooms / Bathrooms" value={`${property.bedrooms} BHK / ${property.bathrooms} Bath`} />
            <InfoRow label="Area" value={`${property.sqft} sq.ft`} />
            <InfoRow label="Furnishing" value={property.furnishing} />
            <InfoRow label="Parking" value={property.parking ? "Available" : "Not available"} />
          </div>
          {property.amenities.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Amenities</p>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span key={a} className="rounded-full border bg-muted px-2.5 py-1 text-xs">{a}</span>
                ))}
              </div>
            </div>
          )}
        </Panel>

        {/* Tenancy details */}
        <div className="space-y-6">
          <Panel title="Tenancy details">
            <div className="divide-y">
              <InfoRow label="Monthly rent" value={<span className="font-semibold">{inr(tenant.rent)}</span>} />
              <InfoRow label="Security deposit" value={inr(tenant.deposit)} />
              <InfoRow label="Lease start" value={fmtDate(tenant.startDate)} />
              <InfoRow label="Duration" value={`${tenant.durationMonths} months`} />
              {agreement && (
                <>
                  <InfoRow label="Lease end" value={fmtDate(agreement.endDate)} />
                  <InfoRow label="Agreement status" value={<StatusBadge status={agreement.status} />} />
                  {daysLeft !== null && (
                    <InfoRow
                      label="Days remaining"
                      value={
                        <span className={daysLeft < 60 ? "font-semibold text-warning" : "font-semibold"}>
                          {daysLeft > 0 ? `${daysLeft} days` : "Expired"}
                        </span>
                      }
                    />
                  )}
                </>
              )}
            </div>
          </Panel>

          {/* Owner details */}
          {owner && (
            <Panel title="Property owner">
              <Person name={owner.name} avatar={owner.avatar} sub={owner.email} />
              <div className="mt-4 divide-y">
                <InfoRow label="Phone" value={owner.phone} />
                {owner.address && <InfoRow label="Address" value={owner.address} />}
              </div>
              <div className="mt-4">
                <Button asChild className="w-full">
                  <Link to="/tenant/messages">
                    <MessageSquare className="mr-2 size-4" /> Message Owner
                  </Link>
                </Button>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

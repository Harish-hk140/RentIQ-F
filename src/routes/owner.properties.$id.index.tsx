import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bath, BedDouble, Check, Mail, MapPin, Maximize2, Pencil, Phone, Sofa, Trash2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import type { PropertyStatus } from "@/lib/types";
import { fmtDate, inr } from "@/lib/format";
import { Confirm, EmptyState, InfoRow, Panel, Person, StatusBadge } from "@/components/rentiq/common";
import { Gallery } from "@/components/rentiq/gallery";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/owner/properties/$id/")({
  head: () => ({
    meta: [
      { title: "Property Details — RentIQ" },
      { name: "description", content: "Details, occupancy and tenant for your property." },
      { property: "og:title", content: "Property Details — RentIQ" },
      { property: "og:description", content: "Details, occupancy and tenant for your property." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const { db, update } = useApp();
  const navigate = useNavigate();
  const p = db.properties.find((x) => x.id === id);
  if (!p) return <EmptyState icon={Building2} title="Property not found" action={<Button asChild><Link to="/owner/properties">Back</Link></Button>} />;
  const tenant = db.tenants.find((t) => t.propertyId === p.id);
  const inquiries = db.inquiries.filter((i) => i.propertyId === p.id);

  const setStatus = (s: PropertyStatus) => {
    if (s === "Occupied" && !tenant) return void toast.error("Add a tenant from the Tenants page to mark as occupied");
    if (s !== "Occupied" && tenant) return void toast.error("Remove the current tenant first");
    update((d) => ({ ...d, properties: d.properties.map((x) => (x.id === p.id ? { ...x, status: s } : x)) }));
    toast.success(`Status changed to ${s}`);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex gap-2"><StatusBadge status={p.status} /><StatusBadge status={p.type} /></div>
          <h1 className="text-2xl font-bold sm:text-3xl">{p.title}</h1>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-4" /> {p.address}, {p.city}, {p.state} {p.pin}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link to="/owner/properties/$id/edit" params={{ id: p.id }}><Pencil /> Edit property</Link></Button>
          <Confirm title="Delete property?" description="This cannot be undone." confirmLabel="Delete" onConfirm={() => {
            if (tenant) return void toast.error("Remove the tenant before deleting");
            update((d) => ({ ...d, properties: d.properties.filter((x) => x.id !== p.id) }));
            toast.success("Property deleted");
            navigate({ to: "/owner/properties" });
          }} trigger={<Button variant="outline"><Trash2 className="text-destructive" /></Button>} />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Gallery images={p.images} title={p.title} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[{ i: BedDouble, l: "Bedrooms", v: p.bedrooms }, { i: Bath, l: "Bathrooms", v: p.bathrooms }, { i: Maximize2, l: "Area", v: `${p.sqft} sq.ft` }, { i: Sofa, l: "Furnishing", v: p.furnishing }].map((s) => (
              <div key={s.l} className="rounded-xl border bg-card p-4 shadow-card"><s.i className="size-5 text-brand" /><p className="mt-2 text-xs text-muted-foreground">{s.l}</p><p className="text-sm font-semibold">{s.v}</p></div>
            ))}
          </div>
          <Panel title="Description"><p className="text-sm leading-relaxed text-muted-foreground">{p.description}</p></Panel>
          <Panel title="Amenities">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{p.amenities.map((a) => <span key={a} className="flex items-center gap-2 text-sm"><Check className="size-4 text-success" /> {a}</span>)}</div>
          </Panel>
          {inquiries.length > 0 && (
            <Panel title={`Rental inquiries (${inquiries.length})`}>
              {inquiries.map((i) => { const u = db.users.find((x) => x.id === i.tenantUserId); return (
                <div key={i.id} className="flex items-start justify-between gap-3 border-b py-3 last:border-0">
                  <div className="min-w-0"><Person name={u?.name ?? "Tenant"} avatar={u?.avatar} sub={fmtDate(i.at)} size="sm" /><p className="mt-2 text-sm text-muted-foreground">{i.message}</p></div>
                  <StatusBadge status={i.status} />
                </div>); })}
            </Panel>
          )}
        </div>
        <aside className="space-y-4">
          <Panel title="Rental information" bodyClassName="divide-y py-1">
            <InfoRow label="Monthly rent" value={inr(p.rent)} />
            <InfoRow label="Security deposit" value={inr(p.deposit)} />
            <InfoRow label="Available from" value={fmtDate(p.availableFrom)} />
            <InfoRow label="Parking" value={p.parking ? "Available" : "No"} />
          </Panel>
          <Panel title="Occupancy status">
            <Select value={p.status} onValueChange={(v) => setStatus(v as PropertyStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{(["Available", "Occupied", "Under Maintenance", "Draft"] as const).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </Panel>
          <Panel title="Tenant">
            {tenant ? (
              <div className="space-y-3">
                <Person name={tenant.name} avatar={tenant.avatar} sub={`Since ${fmtDate(tenant.startDate)}`} />
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="size-4" /> {tenant.phone}</p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Mail className="size-4" /> {tenant.email}</p>
                <Button variant="outline" size="sm" className="w-full" asChild><Link to="/owner/tenants" search={{ q: tenant.name }}>View tenant</Link></Button>
              </div>
            ) : <p className="text-sm text-muted-foreground">No tenant currently. Add one from the Tenants page.</p>}
          </Panel>
        </aside>
      </div>
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { useOwnerData } from "@/lib/selectors";
import { Confirm, EmptyState, FilterTabs, PageHeader } from "@/components/rentiq/common";
import { PropertyCard } from "@/components/rentiq/property-card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/owner/properties/")({
  head: () => ({
    meta: [
      { title: "My Properties — RentIQ" },
      { name: "description", content: "All properties you own on RentIQ." },
      { property: "og:title", content: "My Properties — RentIQ" },
      { property: "og:description", content: "All properties you own on RentIQ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const F = ["All Properties", "Available", "Occupied", "Under Maintenance", "Draft"] as const;

function Page() {
  const { update } = useApp();
  const { properties } = useOwnerData();
  const navigate = useNavigate();
  const [f, setF] = useState<(typeof F)[number]>("All Properties");
  const list = f === "All Properties" ? properties : properties.filter((p) => p.status === f);
  return (
    <div>
      <PageHeader title="My Properties" description={`${properties.length} properties in your portfolio`} actions={<Button asChild><Link to="/owner/properties/new"><Plus /> Add Property</Link></Button>} />
      <div className="mb-5"><FilterTabs value={f} options={F} onChange={setF} /></div>
      {list.length === 0 ? (
        <EmptyState icon={Building2} title="No properties here" description="Try another filter or add a new property." action={<Button asChild><Link to="/owner/properties/new">Add Property</Link></Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <PropertyCard key={p.id} p={p} onOpen={() => navigate({ to: "/owner/properties/$id", params: { id: p.id } })} footer={<>
              <Button variant="outline" size="sm" className="flex-1" asChild><Link to="/owner/properties/$id" params={{ id: p.id }}><Eye /> View Details</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to="/owner/properties/$id/edit" params={{ id: p.id }}><Pencil /> Edit</Link></Button>
              <Confirm title="Delete this property?" description={`${p.title} will be removed permanently.`} confirmLabel="Delete" onConfirm={() => {
                if (p.status === "Occupied") return void toast.error("Remove the tenant before deleting an occupied property");
                update((d) => ({ ...d, properties: d.properties.filter((x) => x.id !== p.id) }));
                toast.success("Property deleted");
              }} trigger={<Button variant="outline" size="sm" aria-label="Delete property"><Trash2 className="text-destructive" /></Button>} />
            </>} />
          ))}
        </div>
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/lib/store";
import { EmptyState, PageHeader } from "@/components/rentiq/common";
import { PropertyForm } from "@/components/rentiq/property-form";

export const Route = createFileRoute("/owner/properties/$id/edit")({
  head: () => ({
    meta: [
      { title: "Edit Property — RentIQ" },
      { name: "description", content: "Update property details." },
      { property: "og:title", content: "Edit Property — RentIQ" },
      { property: "og:description", content: "Update property details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const { db } = useApp();
  const p = db.properties.find((x) => x.id === id);
  if (!p) return <EmptyState title="Property not found" />;
  return (
    <div>
      <PageHeader title={`Edit ${p.title}`} description="Update details, photos and availability." />
      <PropertyForm existing={p} />
    </div>
  );
}

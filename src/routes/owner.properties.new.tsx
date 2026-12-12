import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/rentiq/common";
import { PropertyForm } from "@/components/rentiq/property-form";

export const Route = createFileRoute("/owner/properties/new")({
  head: () => ({
    meta: [
      { title: "Add Property — RentIQ" },
      { name: "description", content: "List a new rental property." },
      { property: "og:title", content: "Add Property — RentIQ" },
      { property: "og:description", content: "List a new rental property." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div>
      <PageHeader title="Add Property" description="Fill in the details to list a new rental." />
      <PropertyForm />
    </div>
  ),
});

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ExploreView } from "@/components/rentiq/explore-view";
import { PageHeader } from "@/components/rentiq/common";

export const Route = createFileRoute("/tenant/explore/")({
  head: () => ({
    meta: [
      { title: "Explore Properties — RentIQ" },
      { name: "description", content: "Discover available rental properties." },
      { property: "og:title", content: "Explore Properties — RentIQ" },
      { property: "og:description", content: "Discover available rental properties." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  return (
    <div>
      <PageHeader title="Explore Properties" description="Discover verified rentals. Send an inquiry — owners approve before you move in." />
      <ExploreView onOpen={(id) => navigate({ to: "/tenant/explore/$id", params: { id } })} />
    </div>
  );
}

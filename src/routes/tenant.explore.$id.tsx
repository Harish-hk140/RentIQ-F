import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ListingDetail } from "@/components/rentiq/listing-detail";

export const Route = createFileRoute("/tenant/explore/$id")({
  head: () => ({
    meta: [
      { title: "Property Details — RentIQ" },
      { name: "description", content: "View rental property details." },
      { property: "og:title", content: "Property Details — RentIQ" },
      { property: "og:description", content: "View rental property details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  return <ListingDetail id={id} inApp onBack={() => navigate({ to: "/tenant/explore" })} />;
}

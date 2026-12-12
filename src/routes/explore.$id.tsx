import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteNav } from "@/components/rentiq/site-chrome";
import { ListingDetail } from "@/components/rentiq/listing-detail";

export const Route = createFileRoute("/explore/$id")({
  head: () => ({
    meta: [
      { title: "Property Details — RentIQ" },
      { name: "description", content: "View photos, amenities, rent and owner details for this rental property." },
      { property: "og:title", content: "Property Details — RentIQ" },
      { property: "og:description", content: "View photos, amenities, rent and owner details for this rental property." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-page">
        <ListingDetail id={id} inApp={false} onBack={() => navigate({ to: "/explore" })} />
      </div>
      <SiteFooter />
    </div>
  );
}

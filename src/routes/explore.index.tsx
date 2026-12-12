import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteNav } from "@/components/rentiq/site-chrome";
import { ExploreView } from "@/components/rentiq/explore-view";

export const Route = createFileRoute("/explore/")({
  head: () => ({
    meta: [
      { title: "Explore Rental Properties — RentIQ" },
      { name: "description", content: "Browse verified rental homes across Bengaluru, Chennai and Hyderabad with rich filters." },
      { property: "og:title", content: "Explore Rental Properties — RentIQ" },
      { property: "og:description", content: "Browse verified rental homes across Bengaluru, Chennai and Hyderabad with rich filters." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Explore,
});

function Explore() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-page">
        <h1 className="text-3xl font-bold sm:text-4xl">Explore properties</h1>
        <p className="mt-2 text-muted-foreground">Find your next home from verified owners on RentIQ.</p>
        <div className="mt-8"><ExploreView onOpen={(id) => navigate({ to: "/explore/$id", params: { id } })} /></div>
      </div>
      <SiteFooter />
    </div>
  );
}

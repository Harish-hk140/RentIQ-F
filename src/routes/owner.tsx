import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/rentiq/app-shell";

export const Route = createFileRoute("/owner")({
  head: () => ({
    meta: [
      { title: "Owner Dashboard — RentIQ" },
      { name: "description", content: "Your RentIQ owner workspace." },
      { property: "og:title", content: "Owner Dashboard — RentIQ" },
      { property: "og:description", content: "Your RentIQ owner workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AppShell role="owner" />,
});

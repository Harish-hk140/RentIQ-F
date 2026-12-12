import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/rentiq/app-shell";

export const Route = createFileRoute("/tenant")({
  head: () => ({
    meta: [
      { title: "Tenant Dashboard — RentIQ" },
      { name: "description", content: "Your RentIQ tenant workspace." },
      { property: "og:title", content: "Tenant Dashboard — RentIQ" },
      { property: "og:description", content: "Your RentIQ tenant workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AppShell role="tenant" />,
});

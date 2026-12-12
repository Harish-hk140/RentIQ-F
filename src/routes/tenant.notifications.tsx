import { createFileRoute } from "@tanstack/react-router";
import { NotificationsView } from "@/components/rentiq/notifications-view";

export const Route = createFileRoute("/tenant/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — RentIQ" },
      { name: "description", content: "Your RentIQ notification center." },
      { property: "og:title", content: "Notifications — RentIQ" },
      { property: "og:description", content: "Your RentIQ notification center." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NotificationsView,
});

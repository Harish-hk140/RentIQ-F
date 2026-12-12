import { createFileRoute } from "@tanstack/react-router";
import { MessagesView } from "@/components/rentiq/messages-view";
import { PageHeader } from "@/components/rentiq/common";

export const Route = createFileRoute("/owner/messages")({
  validateSearch: (s: Record<string, unknown>): { c?: string } => (typeof s["c"] === "string" ? { c: s["c"] } : {}),
  head: () => ({
    meta: [
      { title: "Messages — RentIQ" },
      { name: "description", content: "Conversations between owners and tenants." },
      { property: "og:title", content: "Messages — RentIQ" },
      { property: "og:description", content: "Conversations between owners and tenants." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { c } = Route.useSearch();
  return (
    <div>
      <PageHeader title="Messages" description="Chat with your tenants in real time." />
      <MessagesView key={c ?? "none"} {...(c ? { initialId: c } : {})} />
    </div>
  );
}

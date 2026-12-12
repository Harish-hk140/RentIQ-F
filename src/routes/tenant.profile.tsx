import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/rentiq/common";
import { ProfileForm } from "@/components/rentiq/settings-view";

export const Route = createFileRoute("/tenant/profile")({
  head: () => ({
    meta: [
      { title: "Profile — RentIQ" },
      { name: "description", content: "Your tenant profile." },
      { property: "og:title", content: "Profile — RentIQ" },
      { property: "og:description", content: "Your tenant profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div>
      <PageHeader title="Profile" description="Keep your contact details up to date for your owner." />
      <ProfileForm />
    </div>
  ),
});

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/rentiq/common";
import { SettingsTabs } from "@/components/rentiq/settings-view";

export const Route = createFileRoute("/owner/settings")({
  head: () => ({
    meta: [
      { title: "Settings — RentIQ" },
      { name: "description", content: "Manage your profile, account and security." },
      { property: "og:title", content: "Settings — RentIQ" },
      { property: "og:description", content: "Manage your profile, account and security." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div>
      <PageHeader title="Settings" description="Manage your profile, account preferences and security." />
      <SettingsTabs role="owner" includeProfile />
    </div>
  ),
});

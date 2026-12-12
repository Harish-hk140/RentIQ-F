import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/rentiq/common";
import { SettingsTabs } from "@/components/rentiq/settings-view";

export const Route = createFileRoute("/tenant/settings")({
  head: () => ({
    meta: [
      { title: "Settings — RentIQ" },
      { name: "description", content: "Manage your account and security." },
      { property: "og:title", content: "Settings — RentIQ" },
      { property: "og:description", content: "Manage your account and security." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div>
      <PageHeader title="Settings" description="Change your password, notifications and account settings." />
      <SettingsTabs role="tenant" includeProfile={false} />
    </div>
  ),
});

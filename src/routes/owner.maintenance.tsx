import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Send, Wrench } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { useOwnerData } from "@/lib/selectors";
import type { MaintenanceStatus } from "@/lib/types";
import { fmtDate } from "@/lib/format";
import { EmptyState, FilterTabs, PageHeader, Panel, StatCard, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Filter = "All" | "Submitted" | "In Progress" | "Resolved" | "Rejected";
const FILTERS: Filter[] = ["All", "Submitted", "In Progress", "Resolved", "Rejected"];
const NEXT_STATUS: Partial<Record<MaintenanceStatus, MaintenanceStatus>> = {
  Submitted: "In Progress",
  "In Progress": "Resolved",
};

export const Route = createFileRoute("/owner/maintenance")({
  head: () => ({
    meta: [
      { title: "Maintenance Requests — RentIQ" },
      { name: "description", content: "Manage maintenance requests from your tenants." },
      { property: "og:title", content: "Maintenance Requests — RentIQ" },
      { property: "og:description", content: "Manage maintenance requests from your tenants." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { update } = useApp();
  const { maintenance, tenantById, propertyById } = useOwnerData();
  const [filter, setFilter] = useState<Filter>("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const list = maintenance
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((m) => filter === "All" || m.status === filter);

  const advance = (id: string, currentStatus: MaintenanceStatus) => {
    const next = NEXT_STATUS[currentStatus];
    if (!next) return;
    update((d) => ({
      ...d,
      maintenance: d.maintenance.map((m) => m.id === id ? { ...m, status: next } : m),
    }));
    toast.success(`Request marked as ${next}`);
  };

  const reject = (id: string) => {
    update((d) => ({
      ...d,
      maintenance: d.maintenance.map((m) => m.id === id ? { ...m, status: "Rejected" as const } : m),
    }));
    toast.success("Request rejected");
  };

  const sendReply = (id: string) => {
    const t = reply.trim();
    if (!t) return;
    const now = new Date().toISOString();
    update((d) => ({
      ...d,
      maintenance: d.maintenance.map((m) =>
        m.id === id ? { ...m, responses: [...m.responses, { from: "owner" as const, text: t, at: now }] } : m,
      ),
    }));
    setReply("");
    toast.success("Response sent to tenant");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance Requests"
        description={`${maintenance.length} total request${maintenance.length !== 1 ? "s" : ""}`}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Submitted" value={maintenance.filter((m) => m.status === "Submitted").length} icon={Wrench} tone="warning" />
        <StatCard label="In Progress" value={maintenance.filter((m) => m.status === "In Progress").length} icon={Wrench} tone="brand" />
        <StatCard label="Resolved" value={maintenance.filter((m) => m.status === "Resolved").length} icon={Wrench} tone="success" />
        <StatCard label="Rejected" value={maintenance.filter((m) => m.status === "Rejected").length} icon={Wrench} tone="muted" />
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <FilterTabs value={filter} options={FILTERS} onChange={setFilter} />
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{list.length}</span> request{list.length !== 1 ? "s" : ""}
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Wrench} title="No requests" description={filter === "All" ? "No maintenance requests yet." : `No ${filter.toLowerCase()} requests.`} />
      ) : (
        <div className="space-y-4">
          {list.map((m) => {
            const tenant = tenantById(m.tenantId);
            const prop = propertyById(m.propertyId);
            const next = NEXT_STATUS[m.status];
            const isExpanded = expanded === m.id;

            return (
              <Panel key={m.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{m.title}</p>
                      <StatusBadge status={m.priority} />
                      <StatusBadge status={m.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {m.id} · {m.category} · {tenant?.name ?? "—"} · {prop?.title ?? "—"} · {fmtDate(m.createdAt)}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">{m.description}</p>
                    {m.images.length > 0 && (
                      <div className="mt-3 flex gap-2">
                        {m.images.map((src, i) => (
                          <img key={i} src={src} alt="" className="h-16 w-24 rounded-lg object-cover border" />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex shrink-0 flex-col gap-2">
                    <Button variant="outline" size="sm" onClick={() => setExpanded(isExpanded ? null : m.id)}>
                      {isExpanded ? "Close" : `Respond (${m.responses.length})`}
                    </Button>
                    {next && (
                      <Button size="sm" onClick={() => advance(m.id, m.status)}>
                        Mark {next}
                      </Button>
                    )}
                    {(m.status === "Submitted" || m.status === "In Progress") && (
                      <Button size="sm" variant="destructive" onClick={() => reject(m.id)}>
                        Reject
                      </Button>
                    )}
                  </div>
                </div>

                {/* Conversation thread */}
                {isExpanded && (
                  <div className="mt-4 border-t pt-4">
                    {m.responses.length === 0 ? (
                      <p className="mb-3 text-sm text-muted-foreground">No responses yet.</p>
                    ) : (
                      <div className="mb-4 space-y-3">
                        {m.responses.map((r, i) => (
                          <div key={i} className={`flex ${r.from === "owner" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${r.from === "owner" ? "bg-primary text-primary-foreground rounded-br-sm" : "border bg-card rounded-bl-sm"}`}>
                              <p className="text-xs font-semibold opacity-70 mb-1">{r.from === "owner" ? "You" : tenant?.name ?? "Tenant"}</p>
                              <p>{r.text}</p>
                              <p className="text-[10px] opacity-60 text-right mt-1">{fmtDate(r.at)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {m.status !== "Resolved" && m.status !== "Rejected" && (
                      <form onSubmit={(e) => { e.preventDefault(); sendReply(m.id); }} className="flex gap-2">
                        <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply to tenant…" className="h-9" />
                        <Button type="submit" size="sm" disabled={!reply.trim()}><Send className="size-4" /> Send</Button>
                      </form>
                    )}
                  </div>
                )}
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ImagePlus, Plus, Send, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { useTenantData } from "@/lib/selectors";
import type { MaintenanceCategory, Priority } from "@/lib/types";
import { fmtDate, uid } from "@/lib/format";
import { EmptyState, FilterTabs, PageHeader, Panel, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Filter = "All" | "Submitted" | "In Progress" | "Resolved" | "Rejected";
const FILTERS: Filter[] = ["All", "Submitted", "In Progress", "Resolved", "Rejected"];
const CATEGORIES: MaintenanceCategory[] = ["Plumbing", "Electrical", "Painting", "Cleaning", "Appliance Repair", "Other"];
const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];

const sel = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-hidden focus:border-brand focus:ring-3 focus:ring-brand/15";

export const Route = createFileRoute("/tenant/maintenance")({
  head: () => ({
    meta: [
      { title: "Maintenance Requests — RentIQ" },
      { name: "description", content: "Raise and track maintenance requests." },
      { property: "og:title", content: "Maintenance Requests — RentIQ" },
      { property: "og:description", content: "Raise and track maintenance requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { update } = useApp();
  const { tenant, property, maintenance } = useTenantData();
  const [filter, setFilter] = useState<Filter>("All");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  // New request form state
  const [category, setCategory] = useState<MaintenanceCategory>("Plumbing");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [images, setImages] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!tenant || !property) {
    return (
      <div>
        <PageHeader title="Maintenance Requests" />
        <EmptyState
          icon={Wrench}
          title="No active rental"
          description="You need an active tenancy to raise maintenance requests."
          action={<Button asChild><Link to="/tenant/explore">Explore Properties</Link></Button>}
        />
      </div>
    );
  }

  const list = maintenance.filter((m) => filter === "All" || m.status === filter);
  const active = selected ? maintenance.find((m) => m.id === selected) : null;

  const addFile = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).slice(0, 4).forEach((f) => {
      if (f.size > 2 * 1024 * 1024) return void toast.error(`${f.name} is over 2 MB`);
      const r = new FileReader();
      r.onload = () => setImages((s) => [...s, String(r.result)]);
      r.readAsDataURL(f);
    });
  };

  const submit = () => {
    if (!title.trim()) { toast.error("Enter a title for the request"); return; }
    if (!desc.trim()) { toast.error("Describe the issue"); return; }
    const id = `MR-${Date.now().toString().slice(-4)}`;
    const now = new Date().toISOString();
    update((d) => ({
      ...d,
      maintenance: [
        {
          id,
          tenantId: tenant.id,
          propertyId: property.id,
          ownerId: tenant.ownerId,
          category,
          title: title.trim(),
          description: desc.trim(),
          images,
          priority,
          status: "Submitted",
          createdAt: now,
          responses: [],
        },
        ...d.maintenance,
      ],
      notifications: [
        {
          id: uid("n"),
          userId: tenant.ownerId,
          type: "New Maintenance Request" as const,
          title: `New request: ${title.trim()}`,
          body: `From ${tenant.name} at ${property.title}.`,
          at: now,
          read: false,
        },
        ...d.notifications,
      ],
    }));
    toast.success("Request submitted", { description: `${id} — ${title}` });
    setTitle(""); setDesc(""); setImages([]); setCategory("Plumbing"); setPriority("Medium");
    setOpen(false);
  };

  const sendReply = (mrId: string) => {
    const t = reply.trim();
    if (!t) return;
    const now = new Date().toISOString();
    update((d) => ({
      ...d,
      maintenance: d.maintenance.map((m) =>
        m.id === mrId ? { ...m, responses: [...m.responses, { from: "tenant" as const, text: t, at: now }] } : m,
      ),
    }));
    setReply("");
    toast.success("Reply sent");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance Requests"
        description={`${maintenance.length} request${maintenance.length !== 1 ? "s" : ""} for ${property.title}`}
        actions={<Button onClick={() => setOpen(true)}><Plus /> New Request</Button>}
      />

      <div className="flex items-center justify-between flex-wrap gap-3">
        <FilterTabs value={filter} options={FILTERS} onChange={setFilter} />
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{list.length}</span> request{list.length !== 1 ? "s" : ""}
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No requests"
          description={filter === "All" ? "Raise your first maintenance request." : `No ${filter.toLowerCase()} requests.`}
          action={filter === "All" ? <Button onClick={() => setOpen(true)}><Plus /> New Request</Button> : undefined}
        />
      ) : (
        <div className="space-y-4">
          {list.map((m) => (
            <Panel key={m.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{m.title}</p>
                    <StatusBadge status={m.priority} />
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{m.id} · {m.category} · Raised {fmtDate(m.createdAt)}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{m.description}</p>
                  {m.images.length > 0 && (
                    <div className="mt-3 flex gap-2">
                      {m.images.map((src, i) => (
                        <img key={i} src={src} alt="" className="h-16 w-24 rounded-lg object-cover border" />
                      ))}
                    </div>
                  )}
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelected(m.id === selected ? null : m.id)}>
                  {m.id === selected ? "Close" : `Responses (${m.responses.length})`}
                </Button>
              </div>

              {selected === m.id && (
                <div className="mt-4 border-t pt-4">
                  {m.responses.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No responses yet.</p>
                  ) : (
                    <div className="space-y-3 mb-4">
                      {m.responses.map((r, i) => (
                        <div key={i} className={`flex ${r.from === "tenant" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${r.from === "tenant" ? "bg-primary text-primary-foreground rounded-br-sm" : "border bg-card rounded-bl-sm"}`}>
                            <p className="font-semibold text-xs mb-1 opacity-70">{r.from === "tenant" ? "You" : "Owner"}</p>
                            <p>{r.text}</p>
                            <p className="text-[10px] opacity-60 text-right mt-1">{fmtDate(r.at)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {m.status !== "Resolved" && m.status !== "Rejected" && (
                    <form onSubmit={(e) => { e.preventDefault(); sendReply(m.id); }} className="flex gap-2">
                      <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Add a comment…" className="h-9" />
                      <Button type="submit" size="sm" disabled={!reply.trim()}><Send className="size-4" /></Button>
                    </form>
                  )}
                </div>
              )}
            </Panel>
          ))}
        </div>
      )}

      {/* New request dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>Raise a maintenance request</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Category</label>
                <select className={sel} value={category} onChange={(e) => setCategory(e.target.value as MaintenanceCategory)}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Priority</label>
                <select className={sel} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                  {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Kitchen sink leaking" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Description</label>
              <Textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Describe the issue in detail…" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Photos (optional)</label>
              <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => addFile(e.target.files)} />
              <div className="flex flex-wrap gap-2">
                {images.map((src, i) => (
                  <div key={i} className="relative">
                    <img src={src} alt="" className="h-16 w-20 rounded-lg object-cover border" />
                    <button type="button" onClick={() => setImages((s) => s.filter((_, j) => j !== i))} className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-card border shadow">
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => fileRef.current?.click()} className="flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-muted-foreground hover:border-brand hover:text-brand">
                  <ImagePlus className="size-4" /> Add
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

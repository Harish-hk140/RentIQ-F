import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MoreHorizontal, Plus, Search, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { useOwnerData } from "@/lib/selectors";
import type { Tenant } from "@/lib/types";
import { fmtDate, inr, uid } from "@/lib/format";
import { Confirm, EmptyState, Field, InfoRow, PageHeader, Person, StatusBadge } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/owner/tenants")({
  validateSearch: (s: Record<string, unknown>): { q?: string } => (typeof s["q"] === "string" ? { q: s["q"] } : {}),
  head: () => ({
    meta: [
      { title: "Tenants — RentIQ" },
      { name: "description", content: "Manage your tenants." },
      { property: "og:title", content: "Tenants — RentIQ" },
      { property: "og:description", content: "Manage your tenants." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const schema = z.object({
  propertyId: z.string().min(1, "Select a property"),
  name: z.string().trim().min(2, "Enter the tenant's name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{9,15}$/, "Enter a valid phone number"),
  startDate: z.string().min(1, "Select a start date"),
  rent: z.coerce.number().min(1000, "Enter monthly rent"),
  deposit: z.coerce.number().min(0, "Enter deposit"),
  durationMonths: z.coerce.number().min(1, "At least 1 month").max(60),
});

function Page() {
  const { db, update, user } = useApp();
  const { tenants, properties, propertyById, payments, agreements } = useOwnerData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [q, setQ] = useState(search.q ?? "");
  const [addOpen, setAddOpen] = useState(false);
  const [profile, setProfile] = useState<Tenant | null>(null);
  const available = properties.filter((p) => p.status === "Available");
  const list = tenants.filter((t) => (t.name + t.email + (propertyById(t.propertyId)?.title ?? "")).toLowerCase().includes(q.toLowerCase()));
  const payStatus = (t: Tenant) => payments.filter((p) => p.tenantId === t.id).sort((a, b) => b.month.localeCompare(a.month))[0]?.status ?? "Pending";
  const agrStatus = (t: Tenant) => agreements.find((a) => a.tenantId === t.id)?.status ?? "Draft";

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { durationMonths: 11 } });

  const add = handleSubmit((v) => {
    const id = uid("t");
    const t: Tenant = { id, ownerId: user!.id, name: v.name, email: v.email, phone: v.phone, avatar: "", propertyId: v.propertyId, rent: v.rent, deposit: v.deposit, startDate: v.startDate, durationMonths: v.durationMonths };
    const end = new Date(v.startDate); end.setMonth(end.getMonth() + v.durationMonths); end.setDate(end.getDate() - 1);
    const prop = propertyById(v.propertyId);
    const ym = new Date().toISOString().slice(0, 7);
    update((d) => ({
      ...d,
      tenants: [...d.tenants, t],
      properties: d.properties.map((p) => (p.id === v.propertyId ? { ...p, status: "Occupied", tenantId: id } : p)),
      agreements: [...d.agreements, { id: `AGR-${Date.now().toString().slice(-6)}`, tenantId: id, propertyId: v.propertyId, ownerId: user!.id, startDate: v.startDate, endDate: end.toISOString().slice(0, 10), rent: v.rent, deposit: v.deposit, status: "Active" }],
      payments: [...d.payments, { id: uid("pay"), txnId: `TXN${Date.now().toString().slice(-9)}`, tenantId: id, propertyId: v.propertyId, ownerId: user!.id, month: ym, amount: v.rent, paidAmount: 0, dueDate: `${ym}-05`, status: "Pending" }],
      notifications: [{ id: uid("n"), userId: user!.id, type: "New Tenant Added", title: `${v.name} added`, body: `Now renting ${prop?.title}.`, at: new Date().toISOString(), read: false }, ...d.notifications],
    }));
    toast.success("Tenant added", { description: `${v.name} is now renting ${prop?.title}. An agreement was created.` });
    reset({ durationMonths: 11 });
    setAddOpen(false);
  });

  const remove = (t: Tenant) => {
    update((d) => ({
      ...d,
      tenants: d.tenants.filter((x) => x.id !== t.id),
      properties: d.properties.map((p) => (p.id === t.propertyId ? (() => { const { tenantId: _omit, ...rest } = p; void _omit; return { ...rest, status: "Available" as const }; })() : p)),
      agreements: d.agreements.map((a) => (a.tenantId === t.id ? { ...a, status: "Expired" as const } : a)),
    }));
    toast.success(`${t.name} removed`, { description: "The property is now marked Available." });
  };

  const contact = (t: Tenant) => {
    const conv = t.userId ? db.conversations.find((c) => c.tenantUserId === t.userId) : db.conversations.find((c) => c.tenantName === t.name);
    if (conv) return navigate({ to: "/owner/messages", search: { c: conv.id } });
    const c = { id: uid("c"), ownerId: user!.id, tenantUserId: t.userId ?? `u-${t.id}`, tenantName: t.name, ownerName: user!.name, propertyTitle: propertyById(t.propertyId)?.title ?? "", messages: [], unreadFor: [] };
    update((d) => ({ ...d, conversations: [c, ...d.conversations] }));
    navigate({ to: "/owner/messages", search: { c: c.id } });
  };

  return (
    <div>
      <PageHeader title="Tenants" description={`${tenants.length} active tenants`} actions={<Button onClick={() => { if (!available.length) return void toast.error("No available properties. Mark a property Available first."); setAddOpen(true); }}><UserPlus /> Add Tenant</Button>} />
      <div className="relative mb-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email or property" className="pl-9" />
      </div>
      {list.length === 0 ? <EmptyState icon={Users} title="No tenants found" description="Add a tenant to one of your available properties." /> : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-card">
          <Table>
            <TableHeader><TableRow className="bg-muted/50">
              <TableHead>Tenant</TableHead><TableHead className="hidden md:table-cell">Phone</TableHead><TableHead>Property</TableHead><TableHead className="hidden lg:table-cell">Rent</TableHead><TableHead className="hidden lg:table-cell">Start date</TableHead><TableHead className="hidden xl:table-cell">Agreement</TableHead><TableHead>Payment</TableHead><TableHead />
            </TableRow></TableHeader>
            <TableBody>
              {list.map((t) => (
                <TableRow key={t.id}>
                  <TableCell><Person name={t.name} avatar={t.avatar} sub={t.email} size="sm" /></TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{t.phone}</TableCell>
                  <TableCell className="max-w-40 truncate">{propertyById(t.propertyId)?.title}</TableCell>
                  <TableCell className="hidden lg:table-cell font-medium">{inr(t.rent)}</TableCell>
                  <TableCell className="hidden lg:table-cell text-muted-foreground">{fmtDate(t.startDate)}</TableCell>
                  <TableCell className="hidden xl:table-cell"><StatusBadge status={agrStatus(t)} /></TableCell>
                  <TableCell><StatusBadge status={payStatus(t)} /></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Tenant actions"><MoreHorizontal /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setProfile(t)}>View Profile</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => contact(t)}>Contact Tenant</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate({ to: "/owner/agreements", search: { tenant: t.id } })}>View Agreement</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <Confirm title={`Remove ${t.name}?`} description="Their agreement will be marked expired and the property becomes available." confirmLabel="Remove tenant" onConfirm={() => remove(t)}
                          trigger={<DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">Remove Tenant</DropdownMenuItem>} />
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!profile} onOpenChange={(o) => !o && setProfile(null)}>
        <DialogContent>
          {profile && <>
            <DialogHeader><DialogTitle>Tenant profile</DialogTitle></DialogHeader>
            <Person name={profile.name} avatar={profile.avatar} sub={profile.email} />
            <div className="divide-y">
              <InfoRow label="Phone" value={profile.phone} />
              <InfoRow label="Property" value={propertyById(profile.propertyId)?.title} />
              <InfoRow label="Monthly rent" value={inr(profile.rent)} />
              <InfoRow label="Security deposit" value={inr(profile.deposit)} />
              <InfoRow label="Rental start" value={fmtDate(profile.startDate)} />
              <InfoRow label="Duration" value={`${profile.durationMonths} months`} />
              <InfoRow label="Payment status" value={<StatusBadge status={payStatus(profile)} />} />
            </div>
            <DialogFooter><Button onClick={() => { const t = profile; setProfile(null); contact(t); }}>Contact Tenant</Button></DialogFooter>
          </>}
        </DialogContent>
      </Dialog>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>Add tenant</DialogTitle><DialogDescription>Assign a tenant to an available property. A rental agreement will be created.</DialogDescription></DialogHeader>
          <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Select Property" error={errors.propertyId?.message}>
              <select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" {...register("propertyId", { onChange: (e) => { const p = propertyById(e.target.value); if (p) { setValue("rent", p.rent); setValue("deposit", p.deposit); } } })}>
                <option value="">Choose…</option>
                {available.map((p) => <option key={p.id} value={p.id}>{p.title} — {inr(p.rent)}</option>)}
              </select>
            </Field></div>
            <Field label="Full name" error={errors.name?.message}><Input {...register("name")} /></Field>
            <Field label="Email" error={errors.email?.message}><Input type="email" {...register("email")} /></Field>
            <Field label="Phone" error={errors.phone?.message}><Input {...register("phone")} /></Field>
            <Field label="Rental start date" error={errors.startDate?.message}><Input type="date" {...register("startDate")} /></Field>
            <Field label="Monthly rent (₹)" error={errors.rent?.message}><Input type="number" {...register("rent")} /></Field>
            <Field label="Security deposit (₹)" error={errors.deposit?.message}><Input type="number" {...register("deposit")} /></Field>
            <Field label="Agreement duration (months)" error={errors.durationMonths?.message}><Input type="number" {...register("durationMonths")} /></Field>
            <DialogFooter className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button><Button type="submit"><Plus /> Add Tenant</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

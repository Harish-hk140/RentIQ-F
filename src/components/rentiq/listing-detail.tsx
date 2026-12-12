import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Bath, BedDouble, CalendarDays, Car, Check, Heart, Mail, MapPin, Maximize2, MessageSquare, Phone, Send, Sofa, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { fmtDate, inr, uid } from "@/lib/format";
import { Gallery } from "./gallery";
import { EmptyState, InfoRow, Panel, Person, StatusBadge } from "./common";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function ListingDetail({ id, onBack, inApp }: { id: string; onBack: () => void; inApp: boolean }) {
  const { db, user, update } = useApp();
  const navigate = useNavigate();
  const p = db.properties.find((x) => x.id === id);
  const owner = db.users.find((u) => u.id === p?.ownerId);
  const [contactOpen, setContactOpen] = useState(false);
  const [inqOpen, setInqOpen] = useState(false);
  const [msg, setMsg] = useState("");

  if (!p) return <EmptyState icon={Building2} title="Property not found" description="This listing may have been removed." action={<Button onClick={onBack}>Back to properties</Button>} />;

  const favs = user ? db.favorites[user.id] ?? [] : [];
  const fav = favs.includes(p.id);
  const existing = user ? db.inquiries.find((i) => i.propertyId === p.id && i.tenantUserId === user.id) : undefined;

  const requireTenant = () => {
    if (!user || user.role !== "tenant") {
      toast.info("Please log in as a tenant to continue");
      navigate({ to: "/login", search: { role: "tenant" } });
      return false;
    }
    return true;
  };

  const toggleFav = () => {
    if (!requireTenant() || !user) return;
    update((d) => ({ ...d, favorites: { ...d.favorites, [user.id]: fav ? favs.filter((f) => f !== p.id) : [...favs, p.id] } }));
    toast.success(fav ? "Removed from favorites" : "Saved to favorites");
  };

  const sendInquiry = () => {
    if (!user) return;
    if (msg.trim().length < 10) return void toast.error("Please write at least 10 characters");
    const now = new Date().toISOString();
    update((d) => ({
      ...d,
      inquiries: [...d.inquiries, { id: uid("INQ"), propertyId: p.id, tenantUserId: user.id, message: msg.trim(), at: now, status: "Pending Owner Approval" }],
      notifications: [{ id: uid("n"), userId: p.ownerId, type: "New Message", title: `Rental inquiry for ${p.title}`, body: `${user.name}: ${msg.trim()}`, at: now, read: false }, ...d.notifications],
    }));
    setInqOpen(false);
    setMsg("");
    toast.success("Inquiry sent", { description: "The owner will review and approve before you can move in." });
  };

  const startChat = () => {
    if (!user || !owner) return;
    let conv = db.conversations.find((c) => c.ownerId === owner.id && c.tenantUserId === user.id);
    if (!conv) {
      conv = { id: uid("c"), ownerId: owner.id, tenantUserId: user.id, ownerName: owner.name, tenantName: user.name, propertyTitle: p.title, messages: [], unreadFor: [] };
      const c = conv;
      update((d) => ({ ...d, conversations: [c, ...d.conversations] }));
    }
    navigate({ to: "/tenant/messages", search: { c: conv.id } });
  };

  return (
    <div>
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to properties
      </button>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap gap-2"><StatusBadge status={p.type} /><StatusBadge status={p.status} /></div>
          <h1 className="text-2xl font-bold sm:text-3xl">{p.title}</h1>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-4" /> {p.address}, {p.city}, {p.state} {p.pin}</p>
        </div>
        <Button variant="outline" onClick={toggleFav}>
          <Heart className={cn(fav && "fill-danger text-danger")} /> {fav ? "Saved" : "Save to Favorites"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Gallery images={p.images} title={p.title} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: BedDouble, l: "Bedrooms", v: p.bedrooms },
              { icon: Bath, l: "Bathrooms", v: p.bathrooms },
              { icon: Maximize2, l: "Area", v: `${p.sqft} sq.ft` },
              { icon: Sofa, l: "Furnishing", v: p.furnishing },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border bg-card p-4 shadow-card">
                <s.icon className="size-5 text-brand" />
                <p className="mt-2 text-xs text-muted-foreground">{s.l}</p>
                <p className="text-sm font-semibold">{s.v}</p>
              </div>
            ))}
          </div>
          <Panel title="About this property"><p className="text-sm leading-relaxed text-muted-foreground">{p.description}</p></Panel>
          <Panel title="Amenities">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {p.amenities.map((a) => (
                <span key={a} className="flex items-center gap-2 text-sm"><Check className="size-4 text-success" /> {a}</span>
              ))}
              <span className="flex items-center gap-2 text-sm"><Car className="size-4 text-success" /> {p.parking ? "Parking available" : "No parking"}</span>
            </div>
          </Panel>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <p className="text-sm text-muted-foreground">Monthly rent</p>
            <p className="font-display text-3xl font-bold">{inr(p.rent)}<span className="text-base font-medium text-muted-foreground">/mo</span></p>
            <div className="mt-4 divide-y">
              <InfoRow label="Security deposit" value={inr(p.deposit)} />
              <InfoRow label="Available from" value={<span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{fmtDate(p.availableFrom)}</span>} />
              <InfoRow label="Property type" value={p.type} />
            </div>
            {existing ? (
              <div className="mt-4 rounded-lg bg-warning-soft p-3 text-sm text-warning">
                <p className="font-semibold">Inquiry sent · Pending owner approval</p>
                <p className="mt-0.5 text-xs">You can move in only after the owner approves.</p>
              </div>
            ) : (
              <Button className="mt-4 w-full" size="lg" onClick={() => requireTenant() && setInqOpen(true)}><Send /> Send Rental Inquiry</Button>
            )}
            <Button variant="outline" className="mt-2 w-full" size="lg" onClick={() => requireTenant() && setContactOpen(true)}><MessageSquare /> Contact Owner</Button>
          </div>
          {owner && (
            <div className="rounded-xl border bg-card p-5 shadow-card">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Listed by</p>
              <Person name={owner.name} avatar={owner.avatar} sub="Verified property owner" />
              {inApp && user?.role === "tenant" && (
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><Phone className="size-4" /> {owner.phone}</p>
                  <p className="flex items-center gap-2"><Mail className="size-4" /> {owner.email}</p>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      <Dialog open={inqOpen} onOpenChange={setInqOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send rental inquiry</DialogTitle>
            <DialogDescription>Introduce yourself to {owner?.name}. The owner must approve before you can occupy {p.title}.</DialogDescription>
          </DialogHeader>
          <Textarea rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Hi, I'm interested in this property. I'm a working professional looking to move in by…" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setInqOpen(false)}>Cancel</Button>
            <Button onClick={sendInquiry}><Send /> Send inquiry</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact owner</DialogTitle>
            <DialogDescription>Reach {owner?.name} about {p.title}.</DialogDescription>
          </DialogHeader>
          {owner && (
            <div className="space-y-3 rounded-lg border p-4">
              <Person name={owner.name} avatar={owner.avatar} sub="Property owner" />
              <p className="flex items-center gap-2 text-sm"><Phone className="size-4 text-muted-foreground" /> {owner.phone}</p>
              <p className="flex items-center gap-2 text-sm"><Mail className="size-4 text-muted-foreground" /> {owner.email}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { if (owner) { void navigator.clipboard?.writeText(owner.phone); toast.success("Phone number copied"); } }}>Copy phone</Button>
            <Button onClick={startChat}><MessageSquare /> Message in RentIQ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

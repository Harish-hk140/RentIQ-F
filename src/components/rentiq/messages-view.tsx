import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, MessageSquare, Search, Send } from "lucide-react";
import { useApp } from "@/lib/store";
import { fmtTime, relTime, uid } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState, Person } from "./common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function MessagesView({ initialId }: { initialId?: string }) {
  const { db, user, update } = useApp();
  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState<string | undefined>(initialId);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const me = user!;

  const convs = useMemo(
    () =>
      db.conversations
        .filter((c) => (me.role === "owner" ? c.ownerId === me.id : c.tenantUserId === me.id))
        .filter((c) => {
          const name = me.role === "owner" ? c.tenantName : c.ownerName;
          return (name + c.propertyTitle).toLowerCase().includes(q.toLowerCase());
        })
        .sort((a, b) => (b.messages.at(-1)?.at ?? "").localeCompare(a.messages.at(-1)?.at ?? "")),
    [db.conversations, me, q],
  );

  const active = db.conversations.find((c) => c.id === activeId);

  useEffect(() => {
    if (!activeId && convs[0] && typeof window !== "undefined" && window.innerWidth >= 1024) setActiveId(convs[0].id);
  }, [activeId, convs]);

  useEffect(() => {
    if (active?.unreadFor.includes(me.id)) {
      update((d) => ({ ...d, conversations: d.conversations.map((c) => (c.id === active.id ? { ...c, unreadFor: c.unreadFor.filter((u) => u !== me.id) } : c)) }));
    }
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [active, me.id, update]);

  const send = () => {
    const t = text.trim();
    if (!t || !active) return;
    const other = me.role === "owner" ? active.tenantUserId : active.ownerId;
    const now = new Date().toISOString();
    update((d) => ({
      ...d,
      conversations: d.conversations.map((c) =>
        c.id === active.id ? { ...c, messages: [...c.messages, { id: uid("m"), from: me.id, text: t, at: now }], unreadFor: Array.from(new Set([...c.unreadFor, other])) } : c,
      ),
      notifications: [{ id: uid("n"), userId: other, type: "New Message", title: `New message from ${me.name}`, body: t, at: now, read: false }, ...d.notifications],
    }));
    setText("");
  };

  const otherName = (c: (typeof convs)[number]) => (me.role === "owner" ? c.tenantName : c.ownerName);
  const otherAvatar = (c: (typeof convs)[number]) => db.users.find((u) => u.id === (me.role === "owner" ? c.tenantUserId : c.ownerId))?.avatar ?? db.tenants.find((t) => t.name === c.tenantName)?.avatar;

  return (
    <div className="grid h-[calc(100vh-12rem)] min-h-[520px] overflow-hidden rounded-xl border bg-card shadow-card lg:grid-cols-[320px_1fr]">
      <div className={cn("flex min-h-0 flex-col border-r", active && "hidden lg:flex")}>
        <div className="border-b p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search conversations" className="pl-9" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {convs.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No conversations found.</p>}
          {convs.map((c) => {
            const last = c.messages.at(-1);
            const unread = c.unreadFor.includes(me.id);
            return (
              <button key={c.id} onClick={() => setActiveId(c.id)} className={cn("flex w-full items-start gap-3 border-b px-4 py-3 text-left transition-colors hover:bg-accent", activeId === c.id && "bg-accent")}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <Person name={otherName(c)} avatar={otherAvatar(c)} sub={c.propertyTitle} size="sm" />
                    <span className="shrink-0 text-[11px] text-muted-foreground">{last ? relTime(last.at) : ""}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 pl-11">
                    <p className={cn("min-w-0 flex-1 truncate text-xs", unread ? "font-semibold text-foreground" : "text-muted-foreground")}>{last?.text ?? "Start the conversation"}</p>
                    {unread && <span className="size-2 shrink-0 rounded-full bg-brand" />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {active ? (
        <div className="flex min-h-0 flex-col">
          <div className="flex items-center gap-3 border-b px-4 py-3">
            <button className="rounded-md p-1.5 hover:bg-accent lg:hidden" onClick={() => setActiveId(undefined)} aria-label="Back"><ArrowLeft className="size-4" /></button>
            <Person name={otherName(active)} avatar={otherAvatar(active)} sub={active.propertyTitle} />
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-background/60 p-4 sm:p-6">
            {active.messages.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">Say hello 👋</p>}
            {active.messages.map((m) => {
              const mine = m.from === me.id;
              return (
                <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-card", mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border bg-card")}>
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    <p className={cn("mt-1 text-right text-[10px]", mine ? "text-primary-foreground/60" : "text-muted-foreground")}>{fmtTime(m.at)}</p>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t p-3">
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" className="h-10" />
            <Button type="submit" size="lg" className="px-4" disabled={!text.trim()}><Send /> <span className="hidden sm:inline">Send</span></Button>
          </form>
        </div>
      ) : (
        <div className="hidden items-center justify-center p-6 lg:flex">
          <EmptyState icon={MessageSquare} title="Select a conversation" description="Choose a conversation from the list to start messaging." />
        </div>
      )}
    </div>
  );
}

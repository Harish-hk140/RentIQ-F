import type { ReactNode } from "react";
import { Building2, KeyRound } from "lucide-react";
import { Logo } from "./common";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10 animate-page">{children}</div>
      </div>
      <div className="relative hidden overflow-hidden bg-navy lg:block">
        <img src="/images/p1.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/60 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-12 text-navy-foreground">
          <p className="font-display text-3xl font-bold leading-tight">“RentIQ turned rent day from a chore into a notification.”</p>
          <p className="mt-4 text-sm text-navy-foreground/70">Arjun Mehta · Owner of 7 properties, Bengaluru</p>
        </div>
      </div>
    </div>
  );
}

export function RolePicker({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  const opts: { r: Role; t: string; d: string; icon: typeof Building2 }[] = [
    { r: "owner", t: "I am a Property Owner", d: "List & manage rentals", icon: Building2 },
    { r: "tenant", t: "I am a Tenant", d: "Find & manage my home", icon: KeyRound },
  ];
  return (
    <div className="grid grid-cols-2 gap-3" role="radiogroup">
      {opts.map((o) => (
        <button
          key={o.r}
          type="button"
          role="radio"
          aria-checked={value === o.r}
          onClick={() => onChange(o.r)}
          className={cn(
            "rounded-xl border p-4 text-left transition-all",
            value === o.r ? "border-brand bg-brand-soft ring-3 ring-brand/15" : "bg-card hover:border-foreground/20",
          )}
        >
          <o.icon className={cn("size-5", value === o.r ? "text-brand" : "text-muted-foreground")} />
          <p className="mt-3 text-sm font-semibold">{o.t}</p>
          <p className="text-xs text-muted-foreground">{o.d}</p>
        </button>
      ))}
    </div>
  );
}

import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { Logo } from "./common";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/#home", label: "Home" },
  { href: "/explore", label: "Explore Properties" },
  { href: "/#features", label: "Features" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function SiteNav() {
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const dash = user?.role === "owner" ? "/owner" : "/tenant";
  return (
    <header className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {links.map((l) =>
            l.href === "/explore" ? (
              <Link key={l.href} to="/explore" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>{l.label}</Link>
            ) : (
              <a key={l.href} href={l.href} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{l.label}</a>
            ),
          )}
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          {user ? (
            <Button asChild><Link to={dash}>Go to Dashboard</Link></Button>
          ) : (
            <>
              <Button variant="ghost" asChild><Link to="/login">Login</Link></Button>
              <Button asChild><Link to="/signup">Get Started</Link></Button>
            </>
          )}
        </div>
        <button className="ml-auto rounded-md p-2 hover:bg-accent lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t bg-card px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-accent">{l.label}</a>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {user ? (
              <Button asChild className="col-span-2"><Link to={dash}>Go to Dashboard</Link></Button>
            ) : (
              <>
                <Button variant="outline" asChild><Link to="/login">Login</Link></Button>
                <Button asChild><Link to="/signup">Get Started</Link></Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-navy-foreground/60">Smarter Rentals. Simpler Living. One platform for owners and tenants across India.</p>
        </div>
        {[
          { h: "Product", l: [["Features", "/#features"], ["Explore Properties", "/explore"], ["How it works", "/#how"], ["FAQ", "/#faq"]] },
          { h: "Company", l: [["About", "/#about"], ["Testimonials", "/#testimonials"], ["Contact", "/#contact"]] },
          { h: "Get started", l: [["Create account", "/signup"], ["Login", "/login"]] },
        ].map((c) => (
          <div key={c.h}>
            <p className="text-sm font-semibold">{c.h}</p>
            <ul className="mt-4 space-y-2.5">
              {c.l.map(([label, href]) => (
                <li key={label}><a href={href} className="text-sm text-navy-foreground/60 transition-colors hover:text-navy-foreground">{label}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-navy-foreground/50 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} RentIQ Technologies. All rights reserved.</p>
          <p>Privacy · Terms · Security</p>
        </div>
      </div>
    </footer>
  );
}

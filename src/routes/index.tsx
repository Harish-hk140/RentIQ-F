import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight, Bell, Building2, CalendarCheck, Check, FileSignature, Mail, MapPin, Phone, Search,
  ShieldCheck, Star, Users, Wrench, KeyRound, Wallet,
} from "lucide-react";
import { SiteFooter, SiteNav } from "@/components/rentiq/site-chrome";
import { PropertyCard } from "@/components/rentiq/property-card";
import { Field } from "@/components/rentiq/common";
import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RentIQ — Rental Management, Made Effortless" },
      { name: "description", content: "Manage properties, tenants, rent payments, maintenance and agreements in one premium platform for owners and tenants." },
      { property: "og:title", content: "RentIQ — Rental Management, Made Effortless" },
      { property: "og:description", content: "One platform to manage properties, simplify rent payments and create a better rental experience." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Building2, t: "Property Management", d: "List, edit and track every unit with photos, amenities and live occupancy status." },
  { icon: Users, t: "Tenant Management", d: "Keep tenant profiles, contacts, leases and payment standing in one organised place." },
  { icon: CalendarCheck, t: "Monthly Rent Tracking", d: "See who has paid, who is pending and who is overdue — and nudge them in one click." },
  { icon: FileSignature, t: "Digital Rental Agreements", d: "Create, store and renew agreements with clean document previews and expiry tracking." },
  { icon: Wrench, t: "Maintenance Management", d: "Tenants raise requests with photos; owners approve, respond and resolve them fast." },
  { icon: Bell, t: "Smart Notifications", d: "Timely alerts for payments, requests, messages and lease renewals — never miss a beat." },
];

const TESTIMONIALS = [
  { n: "Arjun Mehta", r: "Owner of 7 properties, Bengaluru", a: "https://i.pravatar.cc/150?img=12", q: "I used to chase rent over WhatsApp every month. Now I see everything at a glance and reminders go out automatically." },
  { n: "Priya Sharma", r: "Tenant, Indiranagar", a: "https://i.pravatar.cc/150?img=45", q: "Paying rent, raising a plumbing issue and downloading my lease all happen in one app. It just feels effortless." },
  { n: "Kavya Reddy", r: "Owner, Hyderabad", a: "https://i.pravatar.cc/150?img=47", q: "Listing a new flat took five minutes. Inquiries come in already organised, and I approve tenants with confidence." },
];

const FAQ = [
  ["Is RentIQ free to try?", "Yes. Create an owner or tenant account and explore every feature with sample data — no card required."],
  ["Can tenants move in directly from a listing?", "No. Tenants send a rental inquiry, and the owner reviews and approves it before any occupancy is set up."],
  ["How do rent payments work?", "Tenants pay via UPI, card or net banking from their dashboard. In this demo, payments are simulated and no real money moves."],
  ["Can I manage properties in multiple cities?", "Absolutely. RentIQ supports any number of properties across cities, each with its own tenants, agreements and history."],
  ["Is my data secure?", "Accounts are role-based, so owners and tenants only ever see what belongs to them."],
];

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Enter a valid email"),
  message: z.string().trim().min(10, "Tell us a bit more (10+ characters)").max(1000),
});

function Landing() {
  const { db } = useApp();
  const navigate = useNavigate();
  const featured = db.properties.filter((p) => p.status === "Available").slice(0, 3);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.infer<typeof contactSchema>>({ resolver: zodResolver(contactSchema) });
  const onContact = handleSubmit(async () => {
    await new Promise((r) => setTimeout(r, 600));
    reset();
    toast.success("Message sent", { description: "Our team will get back to you within one business day." });
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteNav />

      {/* Hero */}
      <section id="home" className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pb-24 lg:pt-20">
          <div className="animate-page">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-card">
              <span className="size-1.5 rounded-full bg-success" /> Smarter Rentals. Simpler Living.
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Rental Management, <span className="text-brand">Made Effortless.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              One intelligent platform to manage properties, simplify rent payments, and create a better rental experience.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" variant="outline" asChild className="h-12 px-6"><Link to="/explore"><Search /> Explore Properties</Link></Button>
              <Button size="lg" asChild className="h-12 px-6"><Link to="/signup">Get Started <ArrowRight /></Link></Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
              {["No credit card needed", "Owner & tenant apps", "Bank-grade privacy"].map((t) => (
                <span key={t} className="flex items-center gap-2"><Check className="size-4 text-success" /> {t}</span>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-2xl shadow-elevated ring-1 ring-border">
              <img src="/images/hero.jpg" alt="Modern apartment building at golden hour" className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]" fetchPriority="high" width={1200} height={960} />
            </div>
            <div className="absolute -bottom-6 -left-4 hidden w-64 rounded-xl border bg-card p-4 shadow-elevated sm:block">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-success-soft text-success"><Wallet className="size-5" /></span>
                <div>
                  <p className="text-xs text-muted-foreground">Rent received</p>
                  <p className="font-display font-bold">₹95,000 · Whitefield Villa</p>
                </div>
              </div>
            </div>
            <div className="absolute -right-3 top-6 hidden rounded-xl border bg-card px-4 py-3 shadow-elevated sm:block">
              <p className="text-xs text-muted-foreground">Maintenance</p>
              <p className="text-sm font-semibold">Plumbing fixed ✓</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Features" title="Everything your rentals need, nothing they don't" sub="Purpose-built tools for owners and tenants — designed to remove the friction from every month of a lease." />
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.t} className="group bg-card p-7 transition-colors hover:bg-background">
                <span className="grid size-11 place-items-center rounded-lg bg-brand-soft text-brand transition-transform group-hover:scale-110"><f.icon className="size-5" /></span>
                <h3 className="mt-5 text-lg font-semibold">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle eyebrow="Featured rentals" title="Homes available right now" align="left" />
            <Button variant="outline" asChild><Link to="/explore">View all properties <ArrowRight /></Link></Button>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <PropertyCard key={p.id} p={p} showStatus={false} onOpen={() => navigate({ to: "/explore/$id", params: { id: p.id } })}
                footer={<Button className="w-full" variant="outline" asChild><Link to="/explore/$id" params={{ id: p.id }}>View Details</Link></Button>} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-navy py-20 text-navy-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">How RentIQ works</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">From listing to lease in three steps</h2>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              { n: "01", t: "Create your account", d: "Sign up as a property owner or a tenant. Each gets a workspace tailored to their role." },
              { n: "02", t: "List or discover", d: "Owners publish properties with photos and details. Tenants filter, save and send inquiries." },
              { n: "03", t: "Manage every month", d: "Collect rent, resolve maintenance, chat and renew agreements — all in one place." },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl border border-navy-foreground/10 bg-navy-muted p-7">
                <p className="font-display text-4xl font-extrabold text-brand">{s.n}</p>
                <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm text-navy-foreground/65">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits / About */}
      <section id="about" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="About RentIQ" title="Built for both sides of the lease" sub="RentIQ connects property owners and tenants on one transparent platform, so every rental relationship runs on clarity instead of chasing." />
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {[
              { icon: Building2, t: "For Property Owners", items: ["Track rent across every property in real time", "Send payment reminders in one click", "Approve tenants only after reviewing inquiries", "Store agreements and get expiry alerts", "Handle maintenance with clear status updates"], cta: "Start as an owner" },
              { icon: KeyRound, t: "For Tenants", items: ["Discover verified rentals with rich filters", "Pay rent by UPI, card or net banking", "Download receipts and your agreement anytime", "Raise maintenance requests with photos", "Chat directly with your owner"], cta: "Start as a tenant" },
            ].map((b) => (
              <div key={b.t} className="rounded-2xl border bg-card p-8 shadow-card">
                <span className="grid size-12 place-items-center rounded-xl bg-navy text-navy-foreground"><b.icon className="size-5" /></span>
                <h3 className="mt-5 text-xl font-bold">{b.t}</h3>
                <ul className="mt-5 space-y-3">
                  {b.items.map((i) => <li key={i} className="flex items-start gap-3 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-success" /> {i}</li>)}
                </ul>
                <Button className="mt-7" asChild><Link to="/signup">{b.cta} <ArrowRight /></Link></Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="border-y bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Testimonials" title="Loved by owners and tenants" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.n} className="flex flex-col rounded-2xl border bg-background p-7">
                <div className="flex gap-0.5 text-warning">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-current" />)}</div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed">“{t.q}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <img src={t.a} alt={t.n} className="size-10 rounded-full object-cover" loading="lazy" />
                  <div><p className="text-sm font-semibold">{t.n}</p><p className="text-xs text-muted-foreground">{t.r}</p></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionTitle eyebrow="FAQ" title="Frequently asked questions" />
          <Accordion type="single" collapsible className="mt-10 rounded-2xl border bg-card px-6 shadow-card">
            {FAQ.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left text-[15px] font-semibold">{q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="pb-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionTitle eyebrow="Contact" title="Talk to the RentIQ team" sub="Questions about onboarding, pricing or partnerships? We'd love to hear from you." align="left" />
            <div className="mt-8 space-y-4 text-sm">
              <p className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand"><Mail className="size-4" /></span> hello@rentiq.in</p>
              <p className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand"><Phone className="size-4" /></span> +91 80 4718 2200</p>
              <p className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand"><MapPin className="size-4" /></span> 3rd Floor, Prestige Tech Park, Bengaluru 560103</p>
              <p className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand"><ShieldCheck className="size-4" /></span> Mon–Sat, 9 AM – 7 PM IST</p>
            </div>
          </div>
          <form onSubmit={onContact} className="space-y-4 rounded-2xl border bg-card p-7 shadow-card">
            <Field label="Your name" error={errors.name?.message}><Input {...register("name")} placeholder="Rahul Verma" /></Field>
            <Field label="Email address" error={errors.email?.message}><Input type="email" {...register("email")} placeholder="rahul@example.com" /></Field>
            <Field label="Message" error={errors.message?.message}><Textarea rows={5} {...register("message")} placeholder="How can we help?" /></Field>
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send message"}</Button>
          </form>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function SectionTitle({ eyebrow, title, sub, align = "center" }: { eyebrow: string; title: string; sub?: string; align?: "center" | "left" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <p className="text-sm font-semibold uppercase tracking-wider text-brand">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{title}</h2>
      {sub && <p className="mt-4 text-muted-foreground">{sub}</p>}
    </div>
  );
}

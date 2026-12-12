import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Eye, EyeOff, Laptop, Smartphone, Monitor } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { initials } from "@/lib/format";
import { Field, Panel } from "./common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{9,15}$/, "Enter a valid phone number"),
  address: z.string().trim().max(200).optional(),
});

export function ProfileForm() {
  const { user, update } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const u = user!;
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: u.name, email: u.email, phone: u.phone, address: u.address ?? "" },
  });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = form;

  const onPhoto = (f?: File) => {
    if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) return void toast.error("Please choose an image under 1.5 MB");
    const r = new FileReader();
    r.onload = () => {
      update((d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, avatar: String(r.result) } : x)) }));
      toast.success("Profile picture updated");
    };
    r.readAsDataURL(f);
  };

  const submit = handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 500));
    update((d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, ...v } : x)) }));
    toast.success("Profile updated");
  });

  return (
    <Panel title="Personal information">
      <div className="mb-6 flex items-center gap-5">
        <Avatar className="size-20">
          {u.avatar && <AvatarImage src={u.avatar} alt={u.name} />}
          <AvatarFallback className="bg-brand-soft text-lg font-semibold text-brand">{initials(u.name)}</AvatarFallback>
        </Avatar>
        <div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Camera /> Change photo</Button>
          <p className="mt-1.5 text-xs text-muted-foreground">JPG or PNG, up to 1.5 MB.</p>
        </div>
      </div>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name?.message}><Input {...register("name")} /></Field>
        <Field label="Email address" error={errors.email?.message}><Input type="email" {...register("email")} /></Field>
        <Field label="Phone number" error={errors.phone?.message}><Input {...register("phone")} /></Field>
        <Field label="Address" error={errors.address?.message}><Input {...register("address")} /></Field>
        <div className="sm:col-span-2 flex justify-end">
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save changes"}</Button>
        </div>
      </form>
    </Panel>
  );
}

const pwSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(8, "Use at least 8 characters").regex(/\d/, "Include at least one number"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { message: "Passwords don't match", path: ["confirm"] });

export function PasswordForm() {
  const { user, update } = useApp();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<z.infer<typeof pwSchema>>({ resolver: zodResolver(pwSchema) });
  const submit = handleSubmit((v) => {
    if (v.current !== user!.password) return setError("current", { message: "Current password is incorrect" });
    update((d) => ({ ...d, users: d.users.map((x) => (x.id === user!.id ? { ...x, password: v.next } : x)) }));
    reset({ current: "", next: "", confirm: "" });
    toast.success("Password updated");
  });
  const t = show ? "text" : "password";
  return (
    <Panel title="Change password" action={<button type="button" onClick={() => setShow((s) => !s)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">{show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}{show ? "Hide" : "Show"}</button>}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
        <Field label="Current password" error={errors.current?.message}><Input type={t} {...register("current")} /></Field>
        <Field label="New password" error={errors.next?.message}><Input type={t} {...register("next")} /></Field>
        <Field label="Confirm new password" error={errors.confirm?.message}><Input type={t} {...register("confirm")} /></Field>
        <div className="sm:col-span-3 flex justify-end"><Button type="submit">Update password</Button></div>
      </form>
    </Panel>
  );
}

function Toggle({ label, desc, defaultOn = true }: { label: string; desc: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted-foreground">{desc}</p></div>
      <Switch checked={on} onCheckedChange={(v) => { setOn(v); toast.success(`${label} ${v ? "enabled" : "disabled"}`); }} />
    </div>
  );
}

export function Preferences({ role }: { role: "owner" | "tenant" }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Email preferences" bodyClassName="divide-y py-2">
        <Toggle label="Monthly statements" desc="A summary of rent and expenses each month" />
        <Toggle label="Product updates" desc="New RentIQ features and tips" defaultOn={false} />
        <Toggle label="Payment receipts" desc="Email a receipt for every payment" />
      </Panel>
      <Panel title="Notification preferences" bodyClassName="divide-y py-2">
        <Toggle label="Rent reminders" desc={role === "owner" ? "When rent is pending or overdue" : "3 days before rent is due"} />
        <Toggle label="Maintenance updates" desc="Status changes on maintenance requests" />
        <Toggle label="New messages" desc="When someone sends you a message" />
        <Toggle label="Agreement expiry" desc="60 and 30 days before a lease ends" />
      </Panel>
    </div>
  );
}

export function Sessions() {
  const [sessions, setSessions] = useState([
    { id: "1", icon: Laptop, device: "Chrome on Windows", where: "Bengaluru, India", current: true, when: "Active now" },
    { id: "2", icon: Smartphone, device: "RentIQ on iPhone 15", where: "Bengaluru, India", current: false, when: "2 hours ago" },
    { id: "3", icon: Monitor, device: "Safari on macOS", where: "Chennai, India", current: false, when: "3 days ago" },
  ]);
  return (
    <Panel title="Active sessions" action={sessions.length > 1 ? <Button variant="outline" size="sm" onClick={() => { setSessions((s) => s.filter((x) => x.current)); toast.success("Signed out of all other sessions"); }}>Sign out others</Button> : undefined}>
      <div className="divide-y">
        {sessions.map((s) => (
          <div key={s.id} className="flex items-center gap-4 py-3">
            <span className="grid size-10 place-items-center rounded-lg bg-muted"><s.icon className="size-5 text-muted-foreground" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{s.device} {s.current && <span className="ml-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">This device</span>}</p>
              <p className="text-xs text-muted-foreground">{s.where} · {s.when}</p>
            </div>
            {!s.current && <Button variant="ghost" size="sm" onClick={() => { setSessions((x) => x.filter((y) => y.id !== s.id)); toast.success("Session signed out"); }}>Sign out</Button>}
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function SettingsTabs({ role, includeProfile }: { role: "owner" | "tenant"; includeProfile: boolean }) {
  return (
    <Tabs defaultValue={includeProfile ? "profile" : "account"}>
      <TabsList className="mb-5">
        {includeProfile && <TabsTrigger value="profile">Profile</TabsTrigger>}
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>
      {includeProfile && <TabsContent value="profile"><ProfileForm /></TabsContent>}
      <TabsContent value="account" className="space-y-6"><PasswordForm /><Preferences role={role} /></TabsContent>
      <TabsContent value="security" className="space-y-6"><PasswordForm /><Sessions /></TabsContent>
    </Tabs>
  );
}

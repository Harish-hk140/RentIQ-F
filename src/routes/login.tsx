import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AuthLayout, RolePicker } from "@/components/rentiq/auth-layout";
import { PasswordInput } from "@/components/rentiq/password-input";
import { Field } from "@/components/rentiq/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "@/lib/store";
import { DEMO } from "@/lib/mock-data";
import type { Role } from "@/lib/types";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): { role?: Role } => (s["role"] === "owner" || s["role"] === "tenant" ? { role: s["role"] } : {}),
  head: () => ({
    meta: [
      { title: "Log in — RentIQ" },
      { name: "description", content: "Log in to your RentIQ owner or tenant dashboard." },
      { property: "og:title", content: "Log in — RentIQ" },
      { property: "og:description", content: "Access your RentIQ owner or tenant dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

function Login() {
  const search = Route.useSearch();
  const [role, setRole] = useState<Role>(search.role ?? "owner");
  const [forgot, setForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const { login } = useApp();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, watch, setError, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const submit = handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 500));
    const res = login(v.email, v.password, role, v.remember);
    if (typeof res === "string") {
      setError("password", { message: res });
      toast.error("Login failed", { description: res });
      return;
    }
    toast.success(`Welcome back, ${res.name.split(" ")[0]}!`);
    navigate({ to: res.role === "owner" ? "/owner" : "/tenant" });
  });

  const fillDemo = () => {
    const d = role === "owner" ? DEMO.owner : DEMO.tenant;
    setValue("email", d.email);
    setValue("password", d.password);
  };

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-sm text-muted-foreground">Log in to continue to your dashboard.</p>
      <div className="mt-8"><RolePicker value={role} onChange={setRole} /></div>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <Field label="Email" error={errors.email?.message}><Input type="email" className="h-11" placeholder="you@example.com" {...register("email")} /></Field>
        <Field label="Password" error={errors.password?.message}><PasswordInput placeholder="••••••••" {...register("password")} /></Field>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={watch("remember")} onCheckedChange={(c) => setValue("remember", !!c)} /> Remember me
          </label>
          <button type="button" onClick={() => setForgot(true)} className="text-sm font-medium text-brand hover:underline">Forgot password?</button>
        </div>
        <Button type="submit" size="lg" className="h-11 w-full" disabled={isSubmitting}>{isSubmitting ? "Logging in…" : "Login"}</Button>
      </form>
      <div className="mt-5 rounded-lg border border-dashed bg-muted/50 p-3 text-xs text-muted-foreground">
        <p><span className="font-semibold text-foreground">Demo {role} account:</span> {role === "owner" ? DEMO.owner.email : DEMO.tenant.email} / {role === "owner" ? DEMO.owner.password : DEMO.tenant.password}</p>
        <button type="button" onClick={fillDemo} className="mt-1 font-medium text-brand hover:underline">Fill demo credentials</button>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to RentIQ? <Link to="/signup" className="font-medium text-brand hover:underline">Create an account</Link>
      </p>

      <Dialog open={forgot} onOpenChange={setForgot}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset your password</DialogTitle>
            <DialogDescription>Enter your email and we'll send you a reset link.</DialogDescription>
          </DialogHeader>
          <Input type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="you@example.com" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setForgot(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!z.string().email().safeParse(forgotEmail).success) return void toast.error("Enter a valid email address");
              setForgot(false);
              toast.success("Reset link sent", { description: `Check ${forgotEmail} for instructions (demo).` });
            }}>Send reset link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AuthLayout>
  );
}

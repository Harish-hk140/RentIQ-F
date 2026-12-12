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
import { useApp } from "@/lib/store";
import type { Role } from "@/lib/types";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create your account — RentIQ" },
      { name: "description", content: "Sign up for RentIQ as a property owner or tenant." },
      { property: "og:title", content: "Create your account — RentIQ" },
      { property: "og:description", content: "Join RentIQ as a property owner or tenant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Signup,
});

const schema = z
  .object({
    role: z.enum(["owner", "tenant"]),
    name: z.string().trim().min(2, "Enter your full name").max(80),
    email: z.string().trim().email("Enter a valid email address").max(255),
    phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, "Enter a valid 10-digit Indian mobile number"),
    password: z.string().min(8, "Use at least 8 characters").regex(/\d/, "Include at least one number"),
    confirm: z.string(),
    address: z.string().trim().max(200).optional(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] })
  .refine((v) => v.role === "tenant" || (v.address ?? "").length >= 5, { message: "Enter your address", path: ["address"] });

function Signup() {
  const [role, setRole] = useState<Role>("owner");
  const { signup } = useApp();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { role: "owner", name: "", email: "", phone: "", password: "", confirm: "", address: "" },
  });

  const pick = (r: Role) => { setRole(r); setValue("role", r); };

  const submit = handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 600));
    const res = signup({ role: v.role, name: v.name, email: v.email, phone: v.phone, password: v.password, ...(v.address ? { address: v.address } : {}) });
    if (typeof res === "string") {
      setError("email", { message: res });
      return void toast.error(res);
    }
    toast.success("Account created!", { description: `Welcome to RentIQ, ${res.name.split(" ")[0]}.` });
    navigate({ to: res.role === "owner" ? "/owner" : "/tenant" });
  });

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold">Create your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">Choose how you'll use RentIQ.</p>
      <div className="mt-8"><RolePicker value={role} onChange={pick} /></div>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <Field label="Full Name" error={errors.name?.message}><Input className="h-11" placeholder="Rahul Verma" {...register("name")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email Address" error={errors.email?.message}><Input type="email" className="h-11" placeholder="you@example.com" {...register("email")} /></Field>
          <Field label="Phone Number" error={errors.phone?.message}><Input className="h-11" placeholder="+91 98765 43210" {...register("phone")} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message}><PasswordInput placeholder="Min. 8 characters" {...register("password")} /></Field>
          <Field label="Confirm Password" error={errors.confirm?.message}><PasswordInput placeholder="Repeat password" {...register("confirm")} /></Field>
        </div>
        {role === "owner" && (
          <Field label="Address" error={errors.address?.message}><Input className="h-11" placeholder="Street, city, PIN" {...register("address")} /></Field>
        )}
        <Button type="submit" size="lg" className="h-11 w-full" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : `Create ${role === "owner" ? "owner" : "tenant"} account`}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/login" search={{ role }} className="font-medium text-brand hover:underline">Log in</Link>
      </p>
    </AuthLayout>
  );
}

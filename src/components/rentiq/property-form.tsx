import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { AMENITIES, PROPERTY_TYPES, STOCK_IMAGES } from "@/lib/mock-data";
import type { Property } from "@/lib/types";
import { uid } from "@/lib/format";
import { Field, Panel } from "./common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const num = (min: number, msg: string) => z.coerce.number({ message: msg }).min(min, msg);
const schema = z.object({
  title: z.string().trim().min(4, "Enter a property title").max(100),
  type: z.string().min(1, "Select a type"),
  description: z.string().trim().min(20, "Describe the property (20+ characters)").max(2000),
  address: z.string().trim().min(5, "Enter the full address"),
  city: z.string().trim().min(2, "Enter a city"),
  state: z.string().trim().min(2, "Enter a state"),
  pin: z.string().trim().regex(/^\d{6}$/, "PIN code must be 6 digits"),
  rent: num(1000, "Enter monthly rent (min ₹1,000)"),
  deposit: num(0, "Enter a deposit"),
  bedrooms: num(1, "At least 1"),
  bathrooms: num(1, "At least 1"),
  sqft: num(100, "Enter area in sq.ft"),
  furnishing: z.enum(["Furnished", "Semi-Furnished", "Unfurnished"]),
  parking: z.enum(["yes", "no"]),
  availableFrom: z.string().min(1, "Select a date"),
});
type FormIn = z.input<typeof schema>;
type FormOut = z.output<typeof schema>;

const sel = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-hidden focus:border-brand focus:ring-3 focus:ring-brand/15";

export function PropertyForm({ existing }: { existing?: Property }) {
  const { user, update } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [amenities, setAmenities] = useState<string[]>(existing?.amenities ?? []);
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const { register, handleSubmit, formState: { errors } } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(schema),
    defaultValues: existing
      ? { ...existing, parking: existing.parking ? "yes" : "no" }
      : { type: "Apartment", furnishing: "Semi-Furnished", parking: "yes", state: "Karnataka", city: "Bengaluru" },
  });

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).slice(0, 6).forEach((f) => {
      if (f.size > 2 * 1024 * 1024) return void toast.error(`${f.name} is over 2 MB`);
      const r = new FileReader();
      r.onload = () => setImages((s) => [...s, String(r.result)]);
      r.readAsDataURL(f);
    });
  };

  const save = (status: "Draft" | "Publish") =>
    handleSubmit((v) => {
      if (status === "Publish" && images.length === 0) return void toast.error("Add at least one photo to publish");
      const { parking, ...rest } = v;
      const finalStatus: Property["status"] = status === "Draft" ? "Draft" : existing && existing.status !== "Draft" ? existing.status : "Available";
      const prop: Property = {
        ...(existing ?? { id: uid("p"), ownerId: user!.id, createdAt: new Date().toISOString() }),
        ...rest,
        parking: parking === "yes",
        amenities,
        images: images.length ? images : [STOCK_IMAGES[0]!],
        status: finalStatus,
      };
      update((d) => ({ ...d, properties: existing ? d.properties.map((p) => (p.id === prop.id ? prop : p)) : [prop, ...d.properties] }));
      toast.success(existing ? "Property updated" : status === "Draft" ? "Saved as draft" : "Property published");
      navigate({ to: "/owner/properties/$id", params: { id: prop.id } });
    }, () => toast.error("Please fix the highlighted fields"))();

  return (
    <form onSubmit={(e) => { e.preventDefault(); void save("Publish"); }} className="space-y-6">
      <Panel title="Basic details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Property Title" error={errors.title?.message}><Input {...register("title")} placeholder="e.g. Skyline Residences 1204" /></Field>
          <Field label="Property Type" error={errors.type?.message}>
            <select className={sel} {...register("type")}>{PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          </Field>
          <div className="sm:col-span-2"><Field label="Description" error={errors.description?.message}><Textarea rows={4} {...register("description")} placeholder="Highlight the layout, light, neighbourhood…" /></Field></div>
        </div>
      </Panel>
      <Panel title="Location">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-4"><Field label="Full Address" error={errors.address?.message}><Input {...register("address")} /></Field></div>
          <Field label="City" error={errors.city?.message}><Input {...register("city")} /></Field>
          <Field label="State" error={errors.state?.message}><Input {...register("state")} /></Field>
          <Field label="PIN Code" error={errors.pin?.message}><Input inputMode="numeric" maxLength={6} {...register("pin")} /></Field>
        </div>
      </Panel>
      <Panel title="Rental & specifications">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Monthly Rent (₹)" error={errors.rent?.message}><Input type="number" {...register("rent")} /></Field>
          <Field label="Security Deposit (₹)" error={errors.deposit?.message}><Input type="number" {...register("deposit")} /></Field>
          <Field label="Bedrooms" error={errors.bedrooms?.message}><Input type="number" {...register("bedrooms")} /></Field>
          <Field label="Bathrooms" error={errors.bathrooms?.message}><Input type="number" {...register("bathrooms")} /></Field>
          <Field label="Square Feet" error={errors.sqft?.message}><Input type="number" {...register("sqft")} /></Field>
          <Field label="Furnishing Status"><select className={sel} {...register("furnishing")}><option>Furnished</option><option>Semi-Furnished</option><option>Unfurnished</option></select></Field>
          <Field label="Parking Availability"><select className={sel} {...register("parking")}><option value="yes">Available</option><option value="no">Not available</option></select></Field>
          <Field label="Available From" error={errors.availableFrom?.message}><Input type="date" {...register("availableFrom")} /></Field>
        </div>
      </Panel>
      <Panel title="Property amenities">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {AMENITIES.map((a) => (
            <label key={a} className={cn("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors", amenities.includes(a) && "border-brand bg-brand-soft")}>
              <Checkbox checked={amenities.includes(a)} onCheckedChange={(c) => setAmenities((s) => (c ? [...s, a] : s.filter((x) => x !== a)))} /> {a}
            </label>
          ))}
        </div>
      </Panel>
      <Panel title="Property images">
        <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => addFiles(e.target.files)} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {images.map((src, i) => (
            <div key={i} className="group relative aspect-[4/3] overflow-hidden rounded-lg border">
              <img src={src} alt="" className="size-full object-cover" />
              <button type="button" onClick={() => setImages((s) => s.filter((_, j) => j !== i))} className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-card shadow-card" aria-label="Remove image"><X className="size-3.5" /></button>
              {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded bg-card px-1.5 text-[10px] font-semibold">Cover</span>}
            </div>
          ))}
          <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-muted-foreground hover:border-brand hover:text-brand">
            <ImagePlus className="size-5" /> Upload
          </button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">No photos handy? <button type="button" className="font-medium text-brand hover:underline" onClick={() => setImages(STOCK_IMAGES.slice(0, 3))}>Use sample photos</button></p>
      </Panel>
      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t bg-background/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
        <Button type="button" variant="outline" onClick={() => navigate({ to: "/owner/properties" })}>Cancel</Button>
        <Button type="button" variant="secondary" onClick={() => void save("Draft")}>Save as Draft</Button>
        <Button type="submit">{existing ? "Update Property" : "Publish Property"}</Button>
      </div>
    </form>
  );
}

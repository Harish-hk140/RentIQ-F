import { useMemo, useState } from "react";
import { SlidersHorizontal, Search, X, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { AMENITIES, PROPERTY_TYPES } from "@/lib/mock-data";
import { PropertyCard } from "./property-card";
import { EmptyState } from "./common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const PAGE = 6;

export function ExploreView({ onOpen }: { onOpen: (id: string) => void }) {
  const { db, user, update } = useApp();
  const [location, setLocation] = useState("");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [type, setType] = useState("all");
  const [beds, setBeds] = useState("any");
  const [furnishing, setFurnishing] = useState("any");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [favOnly, setFavOnly] = useState(false);
  const [page, setPage] = useState(1);

  const favs = user ? db.favorites[user.id] ?? [] : [];

  const list = useMemo(() => {
    const loc = location.trim().toLowerCase();
    return db.properties.filter((p) => {
      if (p.status !== "Available") return false;
      if (loc && !`${p.title} ${p.address} ${p.city} ${p.state}`.toLowerCase().includes(loc)) return false;
      if (minRent && p.rent < Number(minRent)) return false;
      if (maxRent && p.rent > Number(maxRent)) return false;
      if (type !== "all" && p.type !== type) return false;
      if (beds !== "any" && (beds === "4" ? p.bedrooms < 4 : p.bedrooms !== Number(beds))) return false;
      if (furnishing !== "any" && p.furnishing !== furnishing) return false;
      if (amenities.some((a) => !p.amenities.includes(a))) return false;
      if (favOnly && !favs.includes(p.id)) return false;
      return true;
    });
  }, [db.properties, location, minRent, maxRent, type, beds, furnishing, amenities, favOnly, favs]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PAGE, cur * PAGE);

  const toggleFav = (id: string) => {
    if (!user) return void toast.info("Log in as a tenant to save favorites");
    const on = favs.includes(id);
    update((d) => ({ ...d, favorites: { ...d.favorites, [user.id]: on ? favs.filter((f) => f !== id) : [...favs, id] } }));
    toast.success(on ? "Removed from favorites" : "Saved to favorites");
  };

  const clear = () => {
    setLocation(""); setMinRent(""); setMaxRent(""); setType("all"); setBeds("any"); setFurnishing("any"); setAmenities([]); setFavOnly(false); setPage(1);
  };

  const advanced = (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium">Amenities</p>
        <div className="grid grid-cols-2 gap-2">
          {AMENITIES.map((a) => (
            <label key={a} className="flex items-center gap-2 text-sm">
              <Checkbox checked={amenities.includes(a)} onCheckedChange={(c) => { setAmenities((s) => (c ? [...s, a] : s.filter((x) => x !== a))); setPage(1); }} />
              {a}
            </label>
          ))}
        </div>
      </div>
      {user && (
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={favOnly} onCheckedChange={(c) => { setFavOnly(!!c); setPage(1); }} /> Show only my favorites
        </label>
      )}
      <Button variant="outline" onClick={clear} className="w-full">Clear all filters</Button>
    </div>
  );

  return (
    <div>
      <div className="rounded-xl border bg-card p-4 shadow-card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={location} onChange={(e) => { setLocation(e.target.value); setPage(1); }} placeholder="Location, city or locality" className="pl-9" />
          </div>
          <Input type="number" min={0} value={minRent} onChange={(e) => { setMinRent(e.target.value); setPage(1); }} placeholder="Min rent ₹" />
          <Input type="number" min={0} value={maxRent} onChange={(e) => { setMaxRent(e.target.value); setPage(1); }} placeholder="Max rent ₹" />
          <Select value={type} onValueChange={(v) => { setType(v); setPage(1); }}>
            <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {PROPERTY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={beds} onValueChange={(v) => { setBeds(v); setPage(1); }}>
            <SelectTrigger><SelectValue placeholder="Bedrooms" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any bedrooms</SelectItem>
              <SelectItem value="1">1 BHK</SelectItem>
              <SelectItem value="2">2 BHK</SelectItem>
              <SelectItem value="3">3 BHK</SelectItem>
              <SelectItem value="4">4+ BHK</SelectItem>
            </SelectContent>
          </Select>
          <Select value={furnishing} onValueChange={(v) => { setFurnishing(v); setPage(1); }}>
            <SelectTrigger><SelectValue placeholder="Furnishing" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any furnishing</SelectItem>
              <SelectItem value="Furnished">Furnished</SelectItem>
              <SelectItem value="Semi-Furnished">Semi-Furnished</SelectItem>
              <SelectItem value="Unfurnished">Unfurnished</SelectItem>
            </SelectContent>
          </Select>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline"><SlidersHorizontal /> More{amenities.length > 0 && ` (${amenities.length})`}</Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto">
              <SheetHeader><SheetTitle>More filters</SheetTitle></SheetHeader>
              <div className="px-4 pb-6">{advanced}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="my-5 flex items-center justify-between">
        <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">{list.length}</span> properties available</p>
        {(amenities.length > 0 || location || type !== "all" || beds !== "any" || furnishing !== "any" || minRent || maxRent || favOnly) && (
          <button onClick={clear} className="flex items-center gap-1 text-sm font-medium text-brand hover:underline"><X className="size-3.5" /> Clear filters</button>
        )}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Building2} title="No properties match your filters" description="Try widening your rent range or removing some filters." action={<Button variant="outline" onClick={clear}>Clear filters</Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => (
            <PropertyCard
              key={p.id}
              p={p}
              showStatus={false}
              favorite={favs.includes(p.id)}
              onFavorite={() => toggleFav(p.id)}
              onOpen={() => onOpen(p.id)}
              footer={<Button className="w-full" onClick={() => onOpen(p.id)}>View Details</Button>}
            />
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Previous</Button>
          {Array.from({ length: pages }, (_, i) => (
            <Button key={i} size="sm" variant={cur === i + 1 ? "default" : "outline"} onClick={() => setPage(i + 1)}>{i + 1}</Button>
          ))}
          <Button variant="outline" size="sm" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}

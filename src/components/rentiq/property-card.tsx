import type { ReactNode } from "react";
import { Bath, BedDouble, MapPin, Maximize2, Heart } from "lucide-react";
import type { Property } from "@/lib/types";
import { inr } from "@/lib/format";
import { StatusBadge } from "./common";
import { cn } from "@/lib/utils";

export function PropertyCard({ p, footer, showStatus = true, onFavorite, favorite, onOpen, eager = false }: {
  p: Property; footer?: ReactNode; showStatus?: boolean; onFavorite?: () => void; favorite?: boolean; onOpen?: () => void; eager?: boolean;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={p.images[0] ?? "/images/p1.jpg"}
          alt={p.title}
          loading={eager ? "eager" : "lazy"}
          width={600}
          height={450}
          onClick={onOpen}
          className={cn("size-full object-cover transition-transform duration-500 group-hover:scale-105", onOpen && "cursor-pointer")}
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-card/95 px-2.5 py-0.5 text-xs font-medium text-foreground shadow-card">{p.type}</span>
        </div>
        {showStatus && <div className="absolute right-3 top-3"><StatusBadge status={p.status} className="bg-card/95" /></div>}
        {onFavorite && (
          <button
            onClick={onFavorite}
            aria-label={favorite ? "Remove from favorites" : "Save to favorites"}
            className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-card/95 shadow-card transition-transform hover:scale-110"
          >
            <Heart className={cn("size-4", favorite ? "fill-danger text-danger" : "text-foreground")} />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 truncate text-[15px] font-semibold">{p.title}</h3>
          <p className="shrink-0 font-display text-[15px] font-bold">
            {inr(p.rent)}<span className="text-xs font-medium text-muted-foreground">/mo</span>
          </p>
        </div>
        <p className="mt-1 flex items-center gap-1 truncate text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" /> {p.city}, {p.state}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><BedDouble className="size-3.5" /> {p.bedrooms} Bed</span>
          <span className="flex items-center gap-1"><Bath className="size-3.5" /> {p.bathrooms} Bath</span>
          <span className="flex items-center gap-1"><Maximize2 className="size-3.5" /> {p.sqft} sq.ft</span>
          <span>{p.furnishing}</span>
        </div>
        {footer && <div className="mt-4 flex gap-2">{footer}</div>}
      </div>
    </article>
  );
}

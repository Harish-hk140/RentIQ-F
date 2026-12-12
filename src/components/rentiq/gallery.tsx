import { useState } from "react";
import { cn } from "@/lib/utils";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0] ?? "/images/p1.jpg";
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl bg-muted">
        <img src={main} alt={title} className="aspect-[16/9] w-full object-cover" width={1200} height={675} fetchPriority="high" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto">
          {images.map((src, i) => (
            <button key={src + i} onClick={() => setActive(i)} className={cn("shrink-0 overflow-hidden rounded-lg ring-2 transition", i === active ? "ring-brand" : "ring-transparent opacity-70 hover:opacity-100")}>
              <img src={src} alt={`${title} photo ${i + 1}`} className="h-20 w-28 object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

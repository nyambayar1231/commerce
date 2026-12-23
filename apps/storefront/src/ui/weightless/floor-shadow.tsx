import { cn } from "@/lib/utils";

/** The shadow under a floating object: the brand's sign, in quiet lilac. Place it with `className`. */
export function FloorShadow({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none block h-2 rounded-[50%] bg-primary/20", className)}
    />
  );
}

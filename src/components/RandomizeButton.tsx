import type { ComponentProps } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Appens gemensamma slumpknapp: kvadratisk, utan synlig text och alltid med samma symbol.
 * `label` läses upp av skärmläsare och visas när man håller muspekaren över knappen.
 */
export function RandomizeButton({
  label = "Slumpa",
  className,
  ...props
}: Omit<ComponentProps<"button">, "children" | "type"> & { label?: string }) {
  return (
    <button
      {...props}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "randomize-button flex size-9 shrink-0 items-center justify-center rounded-md border border-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      <RefreshCw aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}

import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-violet-500/30 bg-violet-950/60 px-3 py-1 text-xs font-bold text-violet-200",
        className,
      )}
      {...props}
    />
  );
}

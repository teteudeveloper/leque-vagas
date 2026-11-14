import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center rounded-md text-sm font-semibold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-coral-600 text-white shadow-sm shadow-coral-600/20 hover:-translate-y-0.5 hover:bg-coral-700 hover:shadow-md",
        secondary: "border border-violet-500/30 bg-violet-950 text-violet-200 hover:bg-violet-900",
        outline:
          "border border-slate-700 bg-ink-800 text-slate-200 hover:border-violet-400 hover:bg-ink-700 hover:text-white",
        ghost: "text-slate-400 hover:bg-ink-800 hover:text-white",
      },
      size: { default: "px-4 py-3", sm: "px-3 py-2", lg: "px-6 py-3.5" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}
export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
export { buttonVariants };

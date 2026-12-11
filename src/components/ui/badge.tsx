import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#20C982]/40 bg-[#20C982]/15 text-[#8DE0B5]",
        secondary: "border-[#254638] bg-[#0D251C] text-[#9AAFA4]",
        warning: "border-[#E9B44C]/40 bg-[#E9B44C]/15 text-[#E9B44C]",
        error: "border-[#E36D6D]/40 bg-[#E36D6D]/15 text-[#E36D6D]",
        outline: "border-[#254638] bg-transparent text-[#F4F8F5]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

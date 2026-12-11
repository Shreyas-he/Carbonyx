import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C982]/70 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#20C982] text-[#071A14] hover:bg-[#1bb574] font-semibold",
        secondary: "bg-[#0D251C] text-[#F4F8F5] border border-[#254638] hover:bg-[#15382b]",
        outline: "border border-[#254638] bg-transparent text-[#F4F8F5] hover:bg-[#102D22] hover:border-[#20C982]/50",
        ghost: "text-[#9AAFA4] hover:text-[#F4F8F5] hover:bg-[#102D22]",
        destructive: "bg-[#E36D6D]/20 text-[#E36D6D] border border-[#E36D6D]/40 hover:bg-[#E36D6D]/30",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 py-2",
        lg: "h-11 px-5 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };

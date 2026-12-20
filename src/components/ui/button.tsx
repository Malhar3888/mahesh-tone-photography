import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#6038F5] text-white hover:bg-[#4E2AD8] focus-visible:ring-[#6038F5]",
        studio:
          "bg-[#262626] text-white hover:bg-[#3A3733] rounded-none tracking-wide focus-visible:ring-[#A58B70]",
        studioOutline:
          "border border-[#262626] bg-transparent text-[#262626] hover:bg-[#262626] hover:text-white rounded-none tracking-wide focus-visible:ring-[#A58B70]",
        outline:
          "border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB] focus-visible:ring-[#6038F5]",
        ghost:
          "text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-[#6038F5]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-7 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

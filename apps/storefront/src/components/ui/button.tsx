import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The shop's buttons, from shadcn/ui's radix-nova button.
 *
 * - Sized for thumbs: 44px by default, 48px (`lg`) for the main action of a page.
 * - A link that looks like a button: `<Button asChild><Link href=…>…</Link></Button>`. Links have
 *   no `disabled`; a disabled link gets `aria-disabled` and looks like a disabled button.
 * - `aria-disabled` on a real `<button>` (add to cart while pending keeps focus that way) does
 *   not grey it out: only `disabled` does.
 * - Icons inside are 20px (16px in `sm` and `icon-sm`) unless they carry a `size-*` class; the
 *   gap spaces them, so they need no margin.
 */
const buttonVariants = cva(
  [
    "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-button border border-transparent bg-clip-padding font-semibold whitespace-nowrap outline-none select-none",
    "transition-[color,background-color,border-color,box-shadow,scale] duration-fast ease-standard active:not-aria-[haspopup]:scale-97",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:cursor-not-allowed [a]:aria-disabled:pointer-events-none [a]:aria-disabled:cursor-not-allowed",
    "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--primary),black_18%)] disabled:bg-muted disabled:text-muted-foreground [a]:aria-disabled:bg-muted [a]:aria-disabled:text-muted-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)] disabled:opacity-50 [a]:aria-disabled:opacity-50",
        outline:
          "border-foreground bg-transparent text-foreground hover:bg-card aria-expanded:bg-accent disabled:opacity-50 [a]:aria-disabled:opacity-50",
        ghost:
          "hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent disabled:opacity-50 [a]:aria-disabled:opacity-50",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50 [a]:aria-disabled:opacity-50",
        link: "text-primary underline-offset-4 hover:underline disabled:opacity-50 [a]:aria-disabled:opacity-50",
      },
      size: {
        default: "h-11 px-5 text-sm",
        sm: "h-9 gap-1.5 px-3 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
        "icon-sm": "size-9 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };

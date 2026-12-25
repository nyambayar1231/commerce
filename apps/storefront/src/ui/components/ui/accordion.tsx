"use client";

import { ChevronDown } from "lucide-react";
import { createContext, type ReactNode, useContext, useId, useState } from "react";
import { cn } from "@/lib/utils";

interface AccordionContextValue {
  openValues: string[];
  toggle: (value: string) => void;
}

interface AccordionItemContextValue {
  value: string;
  prefix: string;
  open: boolean;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const AccordionItemContext = createContext<AccordionItemContextValue | null>(null);

function useAccordion(): AccordionContextValue {
  const context = useContext(AccordionContext);
  if (context === null) throw new Error("Accordion parts must be used within <Accordion>");
  return context;
}

function useAccordionItem(): AccordionItemContextValue {
  const context = useContext(AccordionItemContext);
  if (context === null) {
    throw new Error("AccordionTrigger/AccordionContent must be used within <AccordionItem>");
  }
  return context;
}

/**
 * A disclosure accordion whose content always stays in the HTML (collapsed with CSS), so an
 * open-by-default panel remains readable by crawlers and without JavaScript.
 */
export function Accordion({
  type = "multiple",
  defaultValue = [],
  children,
  className,
}: {
  type?: "single" | "multiple";
  defaultValue?: string[];
  children: ReactNode;
  className?: string;
}) {
  const [openValues, setOpenValues] = useState<string[]>(defaultValue);

  const toggle = (value: string) => {
    setOpenValues((current) => {
      if (current.includes(value)) return current.filter((item) => item !== value);
      return type === "single" ? [value] : [...current, value];
    });
  };

  return (
    <AccordionContext.Provider value={{ openValues, toggle }}>
      <div className={cn("w-full", className)}>{children}</div>
    </AccordionContext.Provider>
  );
}

/** Owns one item's value and unique id prefix for its trigger and content. */
export function AccordionItem({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const { openValues } = useAccordion();
  const rawId = useId();
  const prefix = `accordion-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const open = openValues.includes(value);

  return (
    <AccordionItemContext.Provider value={{ value, prefix, open }}>
      <div data-value={value} className={cn("border-b", className)}>
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export function AccordionTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { toggle } = useAccordion();
  const { value, prefix, open } = useAccordionItem();

  return (
    <button
      type="button"
      id={`${prefix}-trigger`}
      aria-expanded={open}
      aria-controls={`${prefix}-content`}
      data-state={open ? "open" : "closed"}
      onClick={() => toggle(value)}
      className={cn(
        "flex w-full items-center justify-between gap-4 py-4 text-left font-medium",
        className,
      )}
    >
      {children}
      <ChevronDown
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out motion-reduce:transition-none",
          open && "rotate-180",
        )}
        aria-hidden="true"
      />
    </button>
  );
}

export function AccordionContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { prefix, open } = useAccordionItem();

  return (
    <section
      id={`${prefix}-content`}
      aria-labelledby={`${prefix}-trigger`}
      data-state={open ? "open" : "closed"}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div className="overflow-hidden">
        <div className={cn("pb-4 text-sm", className)}>{children}</div>
      </div>
    </section>
  );
}

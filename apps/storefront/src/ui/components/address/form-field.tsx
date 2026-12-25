"use client";

import { useTranslations } from "next-intl";
import { type InputHTMLAttributes, type ReactNode, useId } from "react";
import type { AccountErrorKey } from "@/lib/account/types";
import { cn } from "@/lib/utils";

/** Shared text field styling for the default input and the country select. */
export const inputClassName = cn(
  "flex h-12 w-full rounded-card border border-input bg-background px-3 py-2 text-base",
  "ring-offset-background placeholder:text-muted-foreground md:text-sm",
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

/** A form-level error in an always-present polite live region. */
export function FormMessage({ message }: { message?: AccountErrorKey }) {
  const t = useTranslations("errors");
  return (
    <div aria-live="polite" className="empty:absolute">
      {message ? (
        <div role="alert" className="rounded-card bg-destructive/10 p-3 text-sm text-destructive">
          {t(message)}
        </div>
      ) : null}
    </div>
  );
}

/** A form-level confirmation in an always-present polite live region. */
export function FormNotice({ children }: { children?: ReactNode }) {
  return (
    <div aria-live="polite" className="empty:absolute">
      {children ? (
        <p role="status" className="rounded-card border border-border p-3 text-sm text-success">
          {children}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Label, control and one message line. The render prop is for controls other than a plain input
 * (the country select), which get the same id and accessibility wiring.
 */
export function FormField({
  name,
  label,
  error,
  hint,
  children,
  ...input
}: {
  name: string;
  label: string;
  error?: AccountErrorKey;
  hint?: string;
  children?: (props: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "id" | "children">) {
  const t = useTranslations("errors");
  const generatedId = useId();
  const id = `${generatedId}-${name}`;
  const invalid = Boolean(error);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm leading-6 font-medium text-foreground">
        {label}
      </label>
      {children ? (
        children({ id, describedBy, invalid })
      ) : (
        <input
          {...input}
          id={id}
          name={name}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          className={cn(inputClassName, error && "border-destructive")}
        />
      )}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {t(error)}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

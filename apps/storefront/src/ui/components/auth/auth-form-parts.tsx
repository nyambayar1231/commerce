"use client";

import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type InputHTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import type { AuthActionState, AuthErrorKey, AuthField } from "@/lib/auth/types";
import { cn } from "@/lib/utils";

export const linkClassName =
  "font-medium text-primary underline underline-offset-4 hover:text-primary/80";

export const standaloneLinkClassName =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline";

/**
 * Keeps a success message from outliving the visit. On success a later unmount (or a page
 * parked in a hidden Activity) bumps the key so the caller's attempt remounts with fresh state.
 */
export function useResettableForm(): {
  key: number;
  reset: () => void;
  onSuccess: (succeeded: boolean) => void;
} {
  const [key, setKey] = useState(0);
  const succeeded = useRef(false);

  const reset = useCallback(() => {
    succeeded.current = false;
    setKey((value) => value + 1);
  }, []);

  const onSuccess = useCallback((value: boolean) => {
    succeeded.current = value;
  }, []);

  useEffect(() => {
    return () => {
      if (succeeded.current) reset();
    };
  }, [reset]);

  return { key, reset, onSuccess };
}

export function AuthCard({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="container-content pt-8 pb-24">
      <div className="mx-auto mt-8 w-full max-w-md">
        <div className="rounded-lg border border-border bg-card p-8 shadow-xs">
          <div className="mb-6 text-center">
            <h1 className="text-h1 text-balance">{title}</h1>
            {intro ? <p className="mt-2 text-sm text-muted-foreground">{intro}</p> : null}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

export function FormError({ state }: { state: AuthActionState }) {
  const t = useTranslations("errors");
  return (
    <div aria-live="polite" className="empty:absolute">
      {state.status === "error" && state.message ? (
        <div role="alert" className="rounded-card bg-destructive/10 p-3 text-sm text-destructive">
          {t(state.message)}
        </div>
      ) : null}
    </div>
  );
}

export function fieldError(state: AuthActionState, field: AuthField): AuthErrorKey | undefined {
  return state.status === "error" ? state.fieldErrors?.[field] : undefined;
}

const fieldInputClassName = cn(
  "flex h-12 w-full rounded-card border border-input bg-background px-3 py-2 text-base",
  "ring-offset-background placeholder:text-muted-foreground md:text-sm",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

const FIELD_ICONS = {
  mail: Mail,
  lock: Lock,
  user: User,
} as const;

export function Field({
  name,
  label,
  error,
  hint,
  icon,
  type,
  ...input
}: {
  name: string;
  label: string;
  error?: AuthErrorKey;
  hint?: string;
  icon?: "mail" | "lock" | "user";
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "id">) {
  const tAuth = useTranslations("auth");
  const tErrors = useTranslations("errors");
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const Icon = icon ? FIELD_ICONS[icon] : null;
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="block text-sm leading-6 font-medium">
        {label}
      </label>
      <div className="relative">
        {Icon ? (
          <Icon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        ) : null}
        <input
          {...input}
          id={id}
          name={name}
          type={isPassword ? (visible ? "text" : "password") : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            fieldInputClassName,
            Icon && "pl-10",
            isPassword && "pr-12",
            error && "border-destructive",
          )}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-pressed={visible}
            aria-label={visible ? tAuth("hidePassword") : tAuth("showPassword")}
            className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-button text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            {visible ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {tErrors(error)}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SubmitButton({
  label,
  pendingLabel,
  variant = "default",
}: {
  label: string;
  pendingLabel: string;
  variant?: "default" | "outline";
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" variant={variant} disabled={pending} className="w-full">
      {pending ? pendingLabel : label}
    </Button>
  );
}

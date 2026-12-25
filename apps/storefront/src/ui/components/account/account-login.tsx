"use client";

import { usePathname } from "next/navigation";
import type { AuthAction } from "@/lib/auth/types";
import { LoginForm } from "@/ui/components/auth/login-form";

export function AccountLogin({ action }: { action: AuthAction }) {
  const pathname = usePathname();
  return <LoginForm action={action} next={pathname} />;
}

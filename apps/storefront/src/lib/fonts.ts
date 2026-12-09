// Adapted from saleor-storefront: src/lib/fonts.ts (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { Onest } from "next/font/google";
import { cn } from "@/lib/utils";

/**
 * Onest (direction A, docs/design/brand.md), self-hosted by next/font: downloaded at build time,
 * no runtime Google requests. cyrillic-ext has the Mongolian Ө ө Ү ү; latin-ext has ₮.
 */
export const onest = Onest({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  variable: "--font-onest",
  display: "swap",
});

/** `<html>` attributes: language and the self-hosted Onest variable (no Fraunces, no theme). */
export function getRootHtmlFontProps(lang: string) {
  return { lang, className: cn(onest.variable, "min-h-dvh") };
}

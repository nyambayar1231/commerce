// Adapted from saleor-storefront: src/lib/fonts.ts (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { Onest } from "next/font/google";
import localFont from "next/font/local";
import { cn } from "@/lib/utils";

/**
 * Onest, the text face, self-hosted by next/font: downloaded at build time,
 * no runtime Google requests. cyrillic-ext has the Mongolian Ө ө Ү ү; latin-ext has ₮.
 */
export const onest = Onest({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  variable: "--font-onest",
  display: "swap",
});

/**
 * The display face for headlines: Roboto Flex at its heaviest weight, keeping only the width axis
 * (75–151 %) and the letters Mongolian and English need, 29 KB. It has Ө and Ү, which most wide
 * display fonts lack, but no ₮: prices stay in Onest. Licence: src/styles/fonts/OFL.txt.
 */
const display = localFont({
  src: "../styles/fonts/roboto-flex-display.woff2",
  variable: "--font-flex",
  display: "swap",
  weight: "900",
  declarations: [{ prop: "font-stretch", value: "75% 151%" }],
});

/** `<html>` attributes: the language and the two self-hosted font variables. */
export function getRootHtmlFontProps(lang: string) {
  return { lang, className: cn(onest.variable, display.variable, "min-h-dvh") };
}

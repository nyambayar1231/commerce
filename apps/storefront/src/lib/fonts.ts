// Onest carries Mongolian Cyrillic and the ₮ sign. The display face is a local variable font: it
// lacks ₮, so prices stay in Onest, and it ships in the repo instead of being fetched at runtime.

import { Onest } from "next/font/google";
import localFont from "next/font/local";

export const onest = Onest({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  variable: "--font-onest",
  display: "swap",
});

const display = localFont({
  src: "../styles/fonts/roboto-flex-display.woff2",
  variable: "--font-flex",
  display: "swap",
  weight: "900",
  declarations: [{ prop: "font-stretch", value: "75% 151%" }],
});

/** The root `<html>` attributes: the locale, both font variables and a full-height viewport. */
export function getRootHtmlFontProps(lang: string): { lang: string; className: string } {
  return {
    lang,
    className: `${onest.variable} ${display.variable} min-h-dvh`,
  };
}

import type { ReactNode } from "react";
import { BrowseChrome } from "@/app/browse-chrome";

/** All browse pages render inside the shared chrome's `<main>` region. */
export default function MainLayout({ children }: { children: ReactNode }) {
  return <BrowseChrome>{children}</BrowseChrome>;
}

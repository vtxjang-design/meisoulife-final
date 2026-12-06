"use client";

import { usePathname } from "next/navigation";
import { MinimalPublicHeader } from "@/components/minimal-public-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const MINIMAL_PUBLIC_PATHS = new Set(["/", "/brain-education", "/rhythm-journey"]);

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const usesMinimalChrome = MINIMAL_PUBLIC_PATHS.has(pathname);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {usesMinimalChrome ? <MinimalPublicHeader /> : <SiteHeader />}
      <main>{children}</main>
      {usesMinimalChrome ? null : <SiteFooter />}
    </div>
  );
}

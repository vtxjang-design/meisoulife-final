"use client";

import Link from "next/link";
import { languageButtons, useLanguage, useSiteCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function MinimalPublicHeader() {
  const { language, setLanguage } = useLanguage();
  const copy = useSiteCopy();

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[rgba(6,16,24,0.92)] backdrop-blur-xl">
      <div className="section-shell flex min-h-[64px] flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2.5 sm:min-h-[72px] sm:flex-nowrap sm:py-3.5">
        <Link
          href="/"
          className="min-w-0 flex-1 text-[10px] font-medium leading-4 tracking-[0.06em] text-white/88 sm:text-sm sm:leading-6 sm:tracking-[0.08em]"
        >
          {copy.footer.line1}
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div
            className="inline-flex rounded-full border border-white/8 bg-white/[0.025] p-0.5 sm:p-1"
            aria-label={copy.header.languageSettings}
          >
            {languageButtons.map((button) => (
              <button
                key={button.key}
                type="button"
                onClick={() => setLanguage(button.key)}
                className={cn(
                  "rounded-full px-2 py-1 text-[10px] font-semibold tracking-[0.12em] transition duration-300 sm:px-3 sm:py-1.5 sm:text-xs sm:tracking-[0.2em]",
                  language === button.key ? "bg-white/[0.9] text-ink" : "text-white/62 hover:text-white"
                )}
                aria-pressed={language === button.key}
              >
                {button.label}
              </button>
            ))}
          </div>

          <Link
            href="/login"
            className="inline-flex min-h-[34px] items-center rounded-md border border-white/12 px-2.5 py-1.5 text-[11px] text-white/88 transition hover:border-gold/50 hover:text-white sm:min-h-[40px] sm:px-4 sm:py-2 sm:text-sm"
          >
            {copy.header.login}
          </Link>
        </div>
      </div>
    </header>
  );
}

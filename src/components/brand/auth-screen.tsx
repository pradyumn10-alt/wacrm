"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ShunyaWordmark } from "@/components/brand/wordmark";

/**
 * Shared chrome for login, signup, and password flows: the Shunya Bots
 * wordmark, product name, tagline, and contact line above the card.
 */
export function AuthScreen({ children }: { children: ReactNode }) {
  const t = useTranslations("Brand");
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6 flex w-full max-w-md flex-col items-center gap-2 text-center">
        <ShunyaWordmark className="h-11 w-auto max-w-[16rem] text-foreground" />
        <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
          {t("name")}
        </p>
        <p className="text-sm text-muted-foreground">{t("tagline")}</p>
        <p className="text-xs text-muted-foreground">
          <a
            href="https://shunyabots.com"
            className="text-primary hover:underline"
          >
            {t("websiteLabel")}
          </a>
          <span aria-hidden="true"> · </span>
          <a href="mailto:hello@shunyabots.com" className="hover:underline">
            {t("contactEmail")}
          </a>
        </p>
        <p className="text-xs text-muted-foreground">{t("operator")}</p>
      </div>
      {children}
    </div>
  );
}

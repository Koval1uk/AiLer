"use client";

import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { useLanguage } from "@/context/language-context";
import { LanguageToggle } from "./language-toggle";
import { BookOpen } from "lucide-react";

export function Navbar() {
  const { t } = useLanguage();

  return (
    <nav className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <BookOpen className="h-5 w-5 text-primary" />
          {t("app.title")}
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/dashboard"
            className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {t("nav.dashboard")}
          </Link>
          <LanguageToggle />
          <UserButton />
        </div>
      </div>
    </nav>
  );
}

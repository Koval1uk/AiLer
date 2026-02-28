"use client";

import { useLanguage } from "@/context/language-context";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { locale, setLocale } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLocale(locale === "en" ? "sk" : "en")}
      className="text-sm font-medium"
    >
      {locale === "en" ? "🇸🇰 SK" : "🇬🇧 EN"}
    </Button>
  );
}

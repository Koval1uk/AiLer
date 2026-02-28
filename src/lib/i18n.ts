import en from "@/locales/en.json";
import sk from "@/locales/sk.json";

export type Locale = "en" | "sk";

const translations = { en, sk } as const;

type TranslationKeys = typeof en;

export function getTranslations(locale: Locale): TranslationKeys {
  return translations[locale];
}

export function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current && typeof current === "object" && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }
  return typeof current === "string" ? current : path;
}

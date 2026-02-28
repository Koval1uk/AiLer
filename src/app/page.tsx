"use client";

import { useLanguage } from "@/context/language-context";
import { Navbar } from "@/components/navbar";
import { FileUploader } from "@/components/file-uploader";
import { Sparkles } from "lucide-react";

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background hero-bg">
      <div className="hero-grid" />
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            {t("app.badge")}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
            {t("app.title")}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground">
            {t("app.subtitle")}
          </p>
          <p className="text-sm text-muted-foreground mt-1 px-2">
            {t("app.description")}
          </p>
        </div>
        <FileUploader />
      </main>
    </div>
  );
}

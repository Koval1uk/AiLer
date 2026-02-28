"use client";

import { LanguageProvider } from "@/context/language-context";
import { DocumentProvider } from "@/context/document-context";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <DocumentProvider>{children}</DocumentProvider>
    </LanguageProvider>
  );
}

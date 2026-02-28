"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { useLanguage } from "@/context/language-context";
import { useDocument } from "@/context/document-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Copy, Check, RefreshCw } from "lucide-react";

export function NotesPanel() {
  const { t, locale } = useLanguage();
  const { document } = useDocument();
  const [notes, setNotes] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    if (!document) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: document.text, language: locale }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setNotes(data.notes);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard() {
    if (!notes) return;
    await navigator.clipboard.writeText(notes);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card>
      <CardHeader>
        <div className="space-y-3">
          <div>
            <CardTitle>{t("notes.title")}</CardTitle>
            <CardDescription>{t("notes.description")}</CardDescription>
          </div>
          {notes && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard} className="min-w-0">
                {copied ? (
                  <Check className="h-4 w-4 shrink-0 text-success" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" />
                )}
                <span className="ml-1.5 truncate">{copied ? t("notes.copied") : t("notes.copy")}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={generate} disabled={loading} className="min-w-0">
                <RefreshCw className={`h-4 w-4 shrink-0 ${loading ? "animate-spin" : ""}`} />
                <span className="ml-1.5 truncate">{t("notes.regenerate")}</span>
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!notes && !loading && !error && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-primary/10 p-4 mb-4">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <p className="text-muted-foreground mb-4">{t("notes.description")}</p>
            <Button onClick={generate}>{t("common.generate")}</Button>
          </div>
        )}

        {loading && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground animate-pulse">
              {t("common.generating")}
            </p>
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/5" />
            <div className="pt-2" />
            <Skeleton className="h-6 w-2/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {notes && (
          <div className="markdown-prose max-w-none">
            <ReactMarkdown>{notes}</ReactMarkdown>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

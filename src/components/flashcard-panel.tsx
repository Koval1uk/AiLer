"use client";

import { useState, useRef } from "react";
import { useLanguage } from "@/context/language-context";
import { useDocument } from "@/context/document-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, Download, Layers } from "lucide-react";

interface Flashcard {
  front: string;
  back: string;
}

export function FlashcardPanel() {
  const { t, locale } = useLanguage();
  const { document } = useDocument();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  async function generate() {
    if (!document) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: document.text, language: locale }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCards(data.flashcards);
      setCurrentIndex(0);
      setFlipped(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  function goTo(index: number) {
    setCurrentIndex(index);
    setFlipped(false);
  }

  function prev() {
    if (currentIndex > 0) goTo(currentIndex - 1);
  }

  function next() {
    if (currentIndex < cards.length - 1) goTo(currentIndex + 1);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Only swipe if horizontal movement > vertical (avoid scroll hijacking)
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;

    if (dx < 0) next();
    else prev();
  }

  function exportCsv() {
    const csv = cards
      .map(
        (c) =>
          `"${c.front.replace(/"/g, '""')}","${c.back.replace(/"/g, '""')}"`
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement("a");
    a.href = url;
    a.download = "flashcards.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (cards.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            {t("flashcards.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground animate-pulse">
                {t("common.generating")}
              </p>
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
          ) : (
            <>
              {error && (
                <p className="text-sm text-destructive mb-4">{error}</p>
              )}
              <Button onClick={generate}>{t("common.generate")}</Button>
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  const card = cards[currentIndex];
  const progressPct = ((currentIndex + 1) / cards.length) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            {t("flashcards.title")}
          </span>
          <span className="text-sm font-normal text-muted-foreground">
            {t("flashcards.card")} {currentIndex + 1} {t("flashcards.of")}{" "}
            {cards.length}
          </span>
        </CardTitle>
        {/* Progress bar */}
        <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-2">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="flashcard-scene"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className={`flashcard-card ${flipped ? "is-flipped" : ""}`} onClick={() => setFlipped(!flipped)}>
            {/* Front face */}
            <div className="flashcard-face border-2 border-primary/20 bg-card">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                  {t("flashcards.front")}
                </p>
                <p className="text-base sm:text-lg font-semibold break-words">{card.front}</p>
              </div>
            </div>
            {/* Back face */}
            <div className="flashcard-face flashcard-face--back border-2 border-primary/30 bg-primary/5">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                  {t("flashcards.back")}
                </p>
                <p className="text-base sm:text-lg text-muted-foreground break-words">{card.back}</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          {t("flashcards.flip")} &middot; {t("flashcards.swipeHint")}
        </p>

        <div className="flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={prev}
            disabled={currentIndex === 0}
            className="min-w-0 shrink"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline ml-1">{t("flashcards.prev")}</span>
          </Button>

          <Button variant="outline" size="sm" onClick={exportCsv} className="min-w-0 shrink">
            <Download className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline ml-1">{t("flashcards.export")}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={next}
            disabled={currentIndex === cards.length - 1}
            className="min-w-0 shrink"
          >
            <span className="hidden sm:inline mr-1">{t("flashcards.next")}</span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

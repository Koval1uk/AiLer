"use client";

import { useState } from "react";
import { useLanguage } from "@/context/language-context";
import { useDocument } from "@/context/document-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { RotateCcw } from "lucide-react";

interface QuizQuestion {
  question: string;
  options: string[];
  correct_answer: string;
  funny_explanation: string;
}

function getGradeEmoji(pct: number) {
  if (pct >= 90) return { emoji: "\u{1F3C6}", label: "Outstanding!" };
  if (pct >= 70) return { emoji: "\u{1F389}", label: "Great job!" };
  if (pct >= 50) return { emoji: "\u{1F4AA}", label: "Not bad!" };
  return { emoji: "\u{1F4D6}", label: "Keep studying!" };
}

export function QuizGame() {
  const { t, locale } = useLanguage();
  const { document } = useDocument();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wrongQuestions, setWrongQuestions] = useState<QuizQuestion[]>([]);
  const [isRetryMode, setIsRetryMode] = useState(false);

  async function generate() {
    if (!document) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: document.text, language: locale }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setQuestions(data.questions);
      setCurrentIndex(0);
      setScore(0);
      setFinished(false);
      setSelectedAnswer(null);
      setWrongQuestions([]);
      setIsRetryMode(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(option: string) {
    if (selectedAnswer) return;
    setSelectedAnswer(option);
    const q = questions[currentIndex];
    if (option === q.correct_answer) {
      setScore((s) => s + 1);
    } else {
      setWrongQuestions((prev) => [...prev, q]);
    }
  }

  function next() {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
    }
  }

  function restart() {
    setCurrentIndex(0);
    setScore(0);
    setFinished(false);
    setSelectedAnswer(null);
    setQuestions([]);
    setWrongQuestions([]);
    setIsRetryMode(false);
  }

  function retryWrong() {
    setQuestions(wrongQuestions);
    setWrongQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setFinished(false);
    setSelectedAnswer(null);
    setIsRetryMode(true);
  }

  if (questions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("quiz.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground animate-pulse">
                {t("common.generating")}
              </p>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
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

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    const grade = getGradeEmoji(pct);
    const barColor =
      pct >= 70
        ? "bg-success"
        : pct >= 50
          ? "bg-warning"
          : "bg-destructive";

    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("quiz.score")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-6xl mb-2">{grade.emoji}</p>
            <p className="text-4xl font-bold mb-1">
              {score}/{questions.length}
            </p>
            <p className="text-muted-foreground">{grade.label}</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>0%</span>
              <span className="font-medium text-foreground">{pct}%</span>
              <span>100%</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={restart} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" />
              {t("quiz.restart")}
            </Button>
            {wrongQuestions.length > 0 && (
              <Button onClick={retryWrong}>
                {t("quiz.retryWrong")} ({wrongQuestions.length})
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const q = questions[currentIndex];
  const progressPct = ((currentIndex + 1) / questions.length) * 100;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3 px-4 sm:px-6">
        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {t("quiz.question")} {currentIndex + 1} {t("quiz.of")}{" "}
              {questions.length}
            </span>
            {isRetryMode && (
              <Badge variant="secondary" className="text-xs">
                {t("quiz.retryWrong")}
              </Badge>
            )}
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
        <CardTitle className="text-lg">{q.question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 px-4 sm:px-6">
        {q.options.map((option) => {
          let classes =
            "w-full justify-start text-left h-auto py-3 px-4 border transition-all whitespace-normal break-words";

          if (selectedAnswer) {
            if (option === q.correct_answer) {
              classes +=
                " bg-success text-success-foreground border-success hover:bg-success/90";
            } else if (option === selectedAnswer) {
              classes +=
                " bg-destructive text-white border-destructive hover:bg-destructive/90";
            } else {
              classes += " opacity-50";
            }
          }

          return (
            <Button
              key={option}
              variant={selectedAnswer ? "outline" : "outline"}
              className={classes}
              onClick={() => selectAnswer(option)}
              disabled={!!selectedAnswer}
            >
              {option}
            </Button>
          );
        })}

        {selectedAnswer && (
          <div className="mt-4 space-y-2">
            <Badge
              className={
                selectedAnswer === q.correct_answer
                  ? "bg-success text-success-foreground"
                  : "bg-destructive text-white"
              }
            >
              {selectedAnswer === q.correct_answer
                ? t("quiz.correct")
                : t("quiz.wrong")}
            </Badge>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium">{t("quiz.explanation")}:</span>{" "}
              {q.funny_explanation}
            </p>
            <Button onClick={next} className="mt-2">
              {currentIndex + 1 >= questions.length
                ? t("quiz.finish")
                : t("quiz.next")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

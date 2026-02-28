"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { useDocument } from "@/context/document-context";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { NotesPanel } from "@/components/notes-panel";
import { QuizGame } from "@/components/quiz-game";
import { FlashcardPanel } from "@/components/flashcard-panel";
import { TutorChat } from "@/components/tutor-chat";
import { FileText, Target, Layers, GraduationCap, ArrowLeft } from "lucide-react";

type Tool = "notes" | "quiz" | "flashcards" | "tutor" | null;

const tools: {
  id: Tool;
  nameKey: string;
  descKey: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}[] = [
  {
    id: "notes",
    nameKey: "tools.notes",
    descKey: "tools.notesDesc",
    icon: FileText,
    iconBg: "bg-blue-100 dark:bg-blue-950",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    id: "quiz",
    nameKey: "tools.quiz",
    descKey: "tools.quizDesc",
    icon: Target,
    iconBg: "bg-amber-100 dark:bg-amber-950",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  {
    id: "flashcards",
    nameKey: "tools.flashcards",
    descKey: "tools.flashcardsDesc",
    icon: Layers,
    iconBg: "bg-emerald-100 dark:bg-emerald-950",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "tutor",
    nameKey: "tools.tutor",
    descKey: "tools.tutorDesc",
    icon: GraduationCap,
    iconBg: "bg-purple-100 dark:bg-purple-950",
    iconColor: "text-purple-600 dark:text-purple-400",
  },
];

export default function DashboardPage() {
  const { t } = useLanguage();
  const { document } = useDocument();
  const [activeTool, setActiveTool] = useState<Tool>(null);

  if (!document) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="mx-auto max-w-2xl px-4 py-12 text-center">
          <p className="text-muted-foreground mb-4">
            {t("dashboard.noDocument")}
          </p>
          <Button asChild>
            <Link href="/">{t("dashboard.goToUpload")}</Link>
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-5xl px-3 sm:px-4 py-4 sm:py-8">
        {activeTool ? (
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTool(null)}
              className="mb-4"
            >
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              {t("common.back")}
            </Button>
            {activeTool === "notes" && <NotesPanel />}
            {activeTool === "quiz" && <QuizGame />}
            {activeTool === "flashcards" && <FlashcardPanel />}
            {activeTool === "tutor" && <TutorChat />}
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold mb-1">{t("dashboard.title")}</h1>
            <p className="text-sm text-muted-foreground mb-6">
              {t("dashboard.selectTool")} — {document.fileName}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Card
                    key={tool.id}
                    className="cursor-pointer hover:border-primary/50 hover:shadow-md transition-all duration-200"
                    onClick={() => setActiveTool(tool.id)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-lg">
                        <div
                          className={`rounded-lg p-2.5 ${tool.iconBg}`}
                        >
                          <Icon className={`h-5 w-5 ${tool.iconColor}`} />
                        </div>
                        {t(tool.nameKey)}
                      </CardTitle>
                      <CardDescription>{t(tool.descKey)}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

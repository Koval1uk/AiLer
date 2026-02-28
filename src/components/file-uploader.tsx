"use client";

import { useState, useRef, type DragEvent } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { useDocument } from "@/context/document-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function FileUploader() {
  const { t } = useLanguage();
  const { document, setDocument } = useDocument();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/extract-text", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed.");
      }

      setDocument({
        fileName: data.fileName,
        text: data.text,
        wordCount: data.wordCount,
        charCount: data.charCount,
        truncated: data.truncated,
        warning: data.warning,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div className="space-y-4">
      <Card
        className={`cursor-pointer border-2 border-dashed transition-colors ${
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="text-4xl mb-4">📄</div>
          <p className="text-sm text-muted-foreground text-center">
            {isUploading ? t("upload.uploading") : t("upload.dragDrop")}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {t("upload.supportedFormats")}
          </p>
        </CardContent>
      </Card>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.pptx"
        className="hidden"
        onChange={handleInputChange}
      />

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {document && (
        <Card>
          <CardContent className="pt-6 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{t("upload.success")}</Badge>
            </div>
            <p className="text-sm">
              <span className="font-medium">{t("upload.fileName")}:</span>{" "}
              {document.fileName}
            </p>
            <p className="text-sm">
              <span className="font-medium">{t("upload.wordCount")}:</span>{" "}
              {document.wordCount.toLocaleString()}
            </p>
            <p className="text-sm">
              <span className="font-medium">{t("upload.charCount")}:</span>{" "}
              {document.charCount.toLocaleString()}
            </p>
            {document.warning && (
              <p className="text-sm text-amber-600">{document.warning}</p>
            )}
            <Button variant="outline" size="sm" asChild className="mt-2">
              <Link href="/dashboard">{t("nav.dashboard")} →</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

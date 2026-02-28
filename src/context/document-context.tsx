"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

const STORAGE_KEY = "ailer-document";

interface DocumentData {
  fileName: string;
  text: string;
  wordCount: number;
  charCount: number;
  truncated: boolean;
  warning?: string;
}

interface DocumentContextType {
  document: DocumentData | null;
  setDocument: (doc: DocumentData | null) => void;
}

const DocumentContext = createContext<DocumentContextType | null>(null);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [document, setDocumentState] = useState<DocumentData | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setDocumentState(JSON.parse(stored));
      } catch {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const setDocument = useCallback((doc: DocumentData | null) => {
    setDocumentState(doc);
    if (doc) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  return (
    <DocumentContext.Provider value={{ document, setDocument }}>
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocument(): DocumentContextType {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error("useDocument must be used within a DocumentProvider");
  }
  return context;
}

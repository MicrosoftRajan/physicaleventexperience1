"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export type UiMode = "color" | "mono";

const STORAGE_KEY = "crowdflow:uiMode";

function readStoredMode(): UiMode {
  if (typeof window === "undefined") return "mono";
  const v = window.localStorage.getItem(STORAGE_KEY);
  return v === "color" ? "color" : "mono";
}

function applyModeToDom(mode: UiMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.ui = mode;
}

export function useUiMode() {
  const [mode, setMode] = useState<UiMode>(() => readStoredMode());

  useEffect(() => {
    applyModeToDom(mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage failures (private mode, etc.)
    }
  }, [mode]);

  const toggle = useCallback(() => {
    setMode((m) => (m === "mono" ? "color" : "mono"));
  }, []);

  return useMemo(() => ({ mode, setMode, toggle }), [mode, toggle]);
}


"use client";

import { MotionConfig } from "framer-motion";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import { FirstVisitNotice } from "@/components/layout/FirstVisitNotice";
import { useSettingsStore } from "@/stores/settingsStore";
import { useWorksheetStore } from "@/stores/worksheetStore";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      closeButton
      richColors
      toastOptions={{ className: "font-sans" }}
    />
  );
}

/**
 * Loads persisted preferences and key status once on the client, and the worksheet from
 * sessionStorage only if the user turned on "Keep this session" in this tab.
 */
function ClientBootstrap() {
  useEffect(() => {
    void useSettingsStore.persist.rehydrate();
    useSettingsStore.getState().refreshStoredKeys();
    useWorksheetStore.getState().restoreSession();
  }, []);
  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {/* "user": every framer-motion animation respects prefers-reduced-motion. */}
      <MotionConfig reducedMotion="user">
        <ClientBootstrap />
        {children}
        <FirstVisitNotice />
        <ThemedToaster />
      </MotionConfig>
    </ThemeProvider>
  );
}

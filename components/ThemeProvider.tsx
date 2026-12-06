"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { STORAGE_KEYS } from "@/lib/constants";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey={STORAGE_KEYS.theme}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}

"use client"

import * as React from "react"
import {
  ThemeProvider as NextThemesProvider,
  useTheme,
} from "next-themes"
import { themeColors } from "@/app/lib/themeColors"

// next-themes injects an inline no-flash <script> inside its provider. On a
// client-side locale change the [locale] layout (and this provider) remount, so
// React 19 re-renders that <script> on the client and logs a dev-only warning:
// "Encountered a script tag while rendering React component". It is harmless —
// the theme is set by the SSR'd script and is preserved across the switch — but
// it trips the Next.js dev error overlay. These warnings are stripped from
// production builds, so filter just this one message in development only.
// Matches the resolution documented for shadcn/ui + next-themes under React 19.
if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  const SCRIPT_TAG_WARNING =
    "Encountered a script tag while rendering React component"
  const consoleError = console.error.bind(console) as (
    ...args: unknown[]
  ) => void
  const marker = "__nextThemesScriptWarningFiltered"
  const current = console.error as typeof console.error & {
    [marker]?: boolean
  }

  if (!current[marker]) {
    const patched = ((...args: unknown[]) => {
      if (typeof args[0] === "string" && args[0].includes(SCRIPT_TAG_WARNING)) {
        return
      }
      consoleError(...args)
    }) as typeof console.error & { [marker]?: boolean }
    patched[marker] = true
    console.error = patched
  }
}

function ThemeColorUpdater() {
  const { resolvedTheme } = useTheme()

  React.useEffect(() => {
    const color = resolvedTheme === "dark" ? themeColors.dark : themeColors.light

    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", color))
  }, [resolvedTheme])

  return null
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <ThemeColorUpdater />
      {children}
    </NextThemesProvider>
  )
}

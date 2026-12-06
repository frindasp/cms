"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

type StylePreset = "default" | "liquid-glass" | "neo-brutalism"

function getStylePreset(theme?: string): StylePreset {
  if (theme?.startsWith("liquid-glass")) return "liquid-glass"
  if (theme?.startsWith("neo-brutalism")) return "neo-brutalism"
  return "default"
}

function resolveIsDark(theme: string | undefined, systemDark: boolean): boolean {
  if (theme === "dark" || Boolean(theme?.endsWith("-dark"))) return true
  if (theme === "light" || Boolean(theme?.endsWith("-light"))) return false
  return systemDark
}

function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      <ThemeModeSync />
      <ThemeHotkey />
      {children}
    </NextThemesProvider>
  )
}

function ThemeModeSync() {
  const { theme, setTheme } = useTheme()

  React.useEffect(() => {
    if (theme === "liquid-glass") {
      setTheme("liquid-glass-dark")
      return
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")

    const applyThemeMeta = () => {
      const root = document.documentElement
      const isDark = resolveIsDark(theme, mediaQuery.matches)
      const preset = getStylePreset(theme)

      root.classList.toggle("is-dark", isDark)
      root.dataset.stylePreset = preset
      root.dataset.colorMode = isDark ? "dark" : "light"
      root.style.colorScheme = isDark ? "dark" : "light"
    }

    applyThemeMeta()
    mediaQuery.addEventListener("change", applyThemeMeta)
    return () => mediaQuery.removeEventListener("change", applyThemeMeta)
  }, [theme, setTheme])

  return null
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { theme, setTheme } = useTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key.toLowerCase() !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      const isDark = resolveIsDark(theme, systemDark)
      const preset = getStylePreset(theme)

      if (preset === "liquid-glass") {
        setTheme(isDark ? "liquid-glass-light" : "liquid-glass-dark")
      } else if (preset === "neo-brutalism") {
        setTheme(isDark ? "neo-brutalism-light" : "neo-brutalism-dark")
      } else {
        setTheme(isDark ? "light" : "dark")
      }
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [theme, setTheme])

  return null
}

export { ThemeProvider }

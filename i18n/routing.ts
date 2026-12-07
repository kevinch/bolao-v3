import { defineRouting } from "next-intl/routing"
import { defaultLocale, locales } from "./config"

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every pathname is prefixed with the locale (e.g. /en/about, /pt-br/about).
  localePrefix: "always",
})

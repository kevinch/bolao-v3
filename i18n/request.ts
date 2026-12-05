import * as rootParams from "next/root-params"
import { notFound } from "next/navigation"
import { getRequestConfig } from "next-intl/server"
import { hasLocale } from "next-intl"
import { routing } from "./routing"
import { type Locale } from "./config"

export default getRequestConfig(async ({ locale }) => {
  // `locale` is provided when next-intl already knows it (e.g. when metadata
  // calls `getTranslations({ locale })`). Otherwise resolve it from the
  // `[locale]` route segment via root params (Server Component context only).
  if (!locale) {
    const paramValue = await rootParams.locale()
    if (hasLocale(routing.locales, paramValue)) {
      locale = paramValue
    } else {
      notFound()
    }
  }

  return {
    locale,
    messages: (await import(`../messages/${locale as Locale}.json`)).default,
  }
})

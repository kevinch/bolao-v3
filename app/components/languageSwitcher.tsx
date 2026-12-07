"use client"

import { useLocale, useTranslations } from "next-intl"
import { useTransition } from "react"
import { GlobeIcon } from "@radix-ui/react-icons"
import { usePathname, useRouter } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { locales, type Locale } from "@/i18n/config"

export default function LanguageSwitcher({
  showLabel = false,
}: {
  showLabel?: boolean
}) {
  const t = useTranslations("language")
  const currentLocale = useLocale() as Locale
  const pathname = usePathname()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function setLocale(locale: Locale) {
    if (locale === currentLocale) return
    // Navigate to the same route under the selected locale prefix.
    startTransition(() => {
      router.replace(pathname, { locale })
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={showLabel ? "h-10 gap-2 px-3" : undefined}
          disabled={isPending}
          aria-label={showLabel ? undefined : t("switchTo")}
        >
          <GlobeIcon className="h-4 w-4 text-foreground" aria-hidden />
          {showLabel ? <span>{t(currentLocale)}</span> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {locales.map((locale) => (
          <DropdownMenuItem key={locale} onClick={() => setLocale(locale)}>
            {t(locale)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

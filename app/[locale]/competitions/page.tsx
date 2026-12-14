import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ArrowRightIcon } from "@radix-ui/react-icons"
import { Link } from "@/i18n/navigation"
import PageTitle from "@/app/components/pageTitle"
import JsonLd from "@/app/components/jsonLd"
import {
  getLocalizedAlternates,
  getBreadcrumbJsonLd,
} from "@/app/lib/siteConfig"
import { competitionLandings } from "@/app/lib/competitionLandings"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "competitionLanding" })

  return {
    title: t("indexMetaTitle"),
    description: t("indexMetaDescription"),
    alternates: getLocalizedAlternates(locale, "/competitions"),
  }
}

export default async function CompetitionsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "competitionLanding" })

  const breadcrumbJsonLd = getBreadcrumbJsonLd(locale, [
    { name: t("breadcrumbHome"), path: "" },
    { name: t("breadcrumbIndex"), path: "/competitions" },
  ])

  return (
    <div className="max-w-3xl mx-auto px-4">
      <JsonLd data={breadcrumbJsonLd} />

      <PageTitle center={true}>
        <h1>{t("indexTitle")}</h1>
      </PageTitle>

      <p className="text-center text-gray-600 dark:text-gray-400 max-w-xl mx-auto mb-12">
        {t("indexSubtitle")}
      </p>

      <ul className="grid gap-4 sm:grid-cols-2">
        {competitionLandings.map(({ slug, key }) => (
          <li key={slug}>
            <Link
              href={`/competitions/${slug}`}
              className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 text-card-foreground shadow-sm transition-colors hover:bg-muted/40"
            >
              <span className="font-semibold">{t(`pages.${key}.name`)}</span>
              <ArrowRightIcon aria-hidden className="shrink-0 text-primary" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

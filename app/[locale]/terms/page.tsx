import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import PageTitle from "@/app/components/pageTitle"
import { getLocalizedAlternates } from "@/app/lib/siteConfig"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "terms" })

  return {
    title: t("title"),
    description: t("metaDescription"),
    alternates: getLocalizedAlternates(locale, "/terms"),
  }
}

const SECTION_KEYS = [
  "service",
  "accounts",
  "acceptableUse",
  "content",
  "availability",
  "thirdParties",
  "changes",
  "contact",
] as const

export default async function TermsPage() {
  const t = await getTranslations("terms")

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle center>
        <h1>{t("title")}</h1>
      </PageTitle>

      <p className="mb-10 text-center text-sm text-muted-foreground">
        {t("lastUpdated")}
      </p>
      <p className="mb-10">{t("intro")}</p>

      {SECTION_KEYS.map((key) => (
        <section key={key} className="mb-10">
          <h2 className="mb-4 text-2xl">{t(`${key}.title`)}</h2>
          <p>{t(`${key}.body`)}</p>
        </section>
      ))}
    </div>
  )
}

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ChevronLeftIcon } from "@radix-ui/react-icons"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import PageTitle from "@/app/components/pageTitle"
import JsonLd from "@/app/components/jsonLd"
import {
  SITE_URL,
  getLocalizedAlternates,
  getBreadcrumbJsonLd,
} from "@/app/lib/siteConfig"
import {
  competitionLandings,
  findCompetitionLanding,
} from "@/app/lib/competitionLandings"
import CompetitionCta from "@/app/ui/competitions/competitionCta"

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

// Prerender every curated competition landing. The parent `[locale]` segment
// generates the locales, so each page is built for both.
export function generateStaticParams() {
  return competitionLandings.map(({ slug }) => ({ slug }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, slug } = await props.params
  const competition = findCompetitionLanding(slug)
  if (!competition) return {}

  const t = await getTranslations({ locale, namespace: "competitionLanding" })
  const prefix = `pages.${competition.key}`

  return {
    title: t(`${prefix}.metaTitle`),
    description: t(`${prefix}.metaDescription`),
    alternates: getLocalizedAlternates(locale, `/competitions/${slug}`),
    openGraph: {
      type: "website",
      title: t(`${prefix}.metaTitle`),
      description: t(`${prefix}.metaDescription`),
      url: `${SITE_URL}/${locale}/competitions/${slug}`,
    },
  }
}

const steps = ["step1", "step2", "step3"] as const
const benefits = ["benefitFree", "benefitLive", "benefitAnywhere"] as const

export default async function CompetitionLandingPage(props: Props) {
  const { locale, slug } = await props.params
  const competition = findCompetitionLanding(slug)
  if (!competition) notFound()

  const t = await getTranslations({ locale, namespace: "competitionLanding" })
  const p = (field: string) => t(`pages.${competition.key}.${field}`)

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: p("howToName"),
    description: p("metaDescription"),
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: t(`${step}Title`),
      text: t(`${step}Desc`),
    })),
  }

  const breadcrumbJsonLd = getBreadcrumbJsonLd(locale, [
    { name: t("breadcrumbHome"), path: "" },
    { name: t("breadcrumbIndex"), path: "/competitions" },
    { name: p("name"), path: `/competitions/${slug}` },
  ])

  return (
    <div className="max-w-2xl mx-auto px-4">
      <JsonLd data={howToJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <PageTitle center={true}>
        <h1>{p("h1")}</h1>
      </PageTitle>

      <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
        {p("intro")}
      </p>
      <p className="text-gray-600 dark:text-gray-400 mb-12">{p("highlight")}</p>

      <div className="text-center mb-16">
        <CompetitionCta
          leagueId={competition.leagueId}
          label={t("ctaButton")}
          ariaLabel={t("ctaButtonAria")}
        />
      </div>

      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {t("howToTitle")}
        </h2>
        <ol className="grid md:grid-cols-3 gap-4">
          {steps.map((step, index) => (
            <li key={step} className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">
                {index + 1}
              </div>
              <h3 className="font-semibold mb-2">{t(`${step}Title`)}</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t(`${step}Desc`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6 text-center">{t("whyTitle")}</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {benefits.map((benefit) => (
            <div key={benefit}>
              <h3 className="font-semibold mb-1">{t(`${benefit}Title`)}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t(`${benefit}Desc`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="text-center mb-16">
        <h2 className="text-2xl font-bold mb-4">{t("ctaTitle")}</h2>
        <CompetitionCta
          leagueId={competition.leagueId}
          label={t("ctaButton")}
          ariaLabel={t("ctaButtonAria")}
        />
      </section>

      <footer className="border-t pt-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/competitions">
            <ChevronLeftIcon aria-hidden />
            {t("backToAll")}
          </Link>
        </Button>
      </footer>
    </div>
  )
}

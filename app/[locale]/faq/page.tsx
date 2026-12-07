import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { GlobeIcon } from "@radix-ui/react-icons"
import PageTitle from "@/app/components/pageTitle"
import JsonLd from "@/app/components/jsonLd"
import { getLocalizedAlternates } from "@/app/lib/siteConfig"
import { FOOTBALL_API_SPORTS_LEAGUES } from "@/app/lib/utils"

// Country flags from the api-sports CDN (same source as competition logos).
// "World" competitions have no national flag and fall back to a globe icon.
const COUNTRY_FLAGS: Record<string, string> = {
  Brazil: "https://media.api-sports.io/flags/br.svg",
  England: "https://media.api-sports.io/flags/gb-eng.svg",
  France: "https://media.api-sports.io/flags/fr.svg",
  Germany: "https://media.api-sports.io/flags/de.svg",
  Italy: "https://media.api-sports.io/flags/it.svg",
  Portugal: "https://media.api-sports.io/flags/pt.svg",
  Spain: "https://media.api-sports.io/flags/es.svg",
}

const QUESTION_KEYS = ["1", "2", "3", "4", "5", "6", "7"] as const
const SCORING_TIER_KEYS = [
  "tierExact",
  "tierWinnerScore",
  "tierDraw",
  "tierWinnerLoser",
  "tierGoalDiff",
  "tierWinnerOnly",
] as const

type FaqTranslator = Awaited<ReturnType<typeof getTranslations<"faq">>>

// Supported competitions grouped by country, ordered the same way as the
// create-bolão form's select: countries alphabetical, competitions
// alphabetical within each country.
const competitionsByCountry = Object.entries(
  FOOTBALL_API_SPORTS_LEAGUES.reduce<Record<string, string[]>>(
    (acc, competition) => {
      ;(acc[competition.countryName] ??= []).push(competition.name)
      return acc
    },
    {}
  )
)
  .sort(([countryA], [countryB]) => countryA.localeCompare(countryB))
  .map(([country, names]) => ({
    country,
    flag: COUNTRY_FLAGS[country] ?? null,
    names: [...names].sort((a, b) => a.localeCompare(b)),
  }))

function getScoringAnswerText(t: FaqTranslator): string {
  return [
    t("scoring.intro"),
    ...SCORING_TIER_KEYS.map((key) => t(`scoring.${key}`)),
    t("scoring.championBonus"),
    t("scoring.outro"),
  ].join(" ")
}

function getCompetitionsAnswerText(t: FaqTranslator): string {
  const list = competitionsByCountry
    .map(({ country, names }) => `${country}: ${names.join(", ")}`)
    .join("; ")
  return `${t("a6")} ${list}`
}

function getAnswerText(t: FaqTranslator, key: string): string {
  if (key === "5") return getScoringAnswerText(t)
  if (key === "6") return getCompetitionsAnswerText(t)
  return t(`a${key}`)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "faq" })

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: getLocalizedAlternates(locale, "/faq"),
  }
}

export default async function Faq() {
  const t = await getTranslations("faq")

  const questions = QUESTION_KEYS.map((key) => ({
    key,
    question: t(`q${key}`),
    answer: getAnswerText(t, key),
  }))

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  }

  return (
    <div className="max-w-2xl mx-auto">
      <JsonLd data={faqJsonLd} />

      <PageTitle center={true}>
        <h1>{t("title")}</h1>
      </PageTitle>

      {questions.map(({ key, question, answer }) => (
        <section key={question} className="mb-10">
          <h2 className="text-2xl mb-4">{question}</h2>
          {key === "5" ? (
            <>
              <p className="mb-4">{t("scoring.intro")}</p>
              <ul className="list-disc pl-6 mb-4 space-y-2">
                {SCORING_TIER_KEYS.map((tierKey) => (
                  <li key={tierKey}>{t(`scoring.${tierKey}`)}</li>
                ))}
              </ul>
              <p className="mb-4">{t("scoring.championBonus")}</p>
              <p>{t("scoring.outro")}</p>
            </>
          ) : key === "6" ? (
            <>
              <p className="mb-4">{t("a6")}</p>
              <div className="space-y-4">
                {competitionsByCountry.map(({ country, flag, names }) => (
                  <div key={country}>
                    <p className="flex items-center gap-2 font-medium">
                      {flag ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={flag}
                          alt=""
                          width={20}
                          height={14}
                          className="h-3.5 w-5 shrink-0 rounded-sm border border-border object-cover"
                        />
                      ) : (
                        <GlobeIcon
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-muted-foreground"
                        />
                      )}
                      {country}
                    </p>
                    <ul className="list-disc pl-6 mt-1 space-y-1">
                      {names.map((name) => (
                        <li key={name}>{name}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p>{answer}</p>
          )}
        </section>
      ))}
    </div>
  )
}

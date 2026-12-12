import { Suspense } from "react"
import { getLocale, getTranslations } from "next-intl/server"
import { currentUser } from "@clerk/nextjs/server"
import PageTitle from "@/app/components/pageTitle"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import InviteRedirector from "@/app/components/InviteRedirector"
import JsonLd from "@/app/components/jsonLd"
import { SITE_URL, SITE_NAME, getSiteDescription } from "@/app/lib/siteConfig"
import Championships from "@/app/ui/home/championships"
import SignedInHome from "@/app/ui/home/signedInHome"
import MatchesSkeleton from "@/app/ui/home/matchesSkeleton"

// Football requests opt into a shared cache; Clerk keeps this page dynamic.
export const revalidate = 300

const sectionSpaceing = "mb-18"

function getWebApplicationJsonLd(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: SITE_URL,
    description,
    applicationCategory: "SportsApplication",
    operatingSystem: "Any (web browser)",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    inLanguage: ["en", "pt-BR"],
  }
}

type HomeTranslator = Awaited<ReturnType<typeof getTranslations<"home">>>

// "How to create a bolão" as HowTo structured data, mirroring the on-page
// three-step section so assistants and search can lift it as step-by-step.
function getHowToJsonLd(t: HomeTranslator) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: t("howItWorks"),
    step: (["step1", "step2", "step3"] as const).map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: t(`${step}Title`),
      text: t(`${step}Desc`),
    })),
  }
}

async function Home() {
  const user = await currentUser()
  const t = await getTranslations("home")

  if (user) {
    return (
      <div>
        <InviteRedirector signedIn />
        <PageTitle>
          <h1>
            {t("greeting")}
            <br />
            <span className="font-bold">
              {user.username
                ? `${user.username}.`
                : user.emailAddresses[0].emailAddress.split("@")[0]}
            </span>
          </h1>
        </PageTitle>

        <Suspense fallback={<MatchesSkeleton />}>
          <SignedInHome userId={user.id} />
        </Suspense>
      </div>
    )
  }

  const locale = await getLocale()
  const webApplicationJsonLd = getWebApplicationJsonLd(
    getSiteDescription(locale)
  )
  const howToJsonLd = getHowToJsonLd(t)

  return (
    <div className="max-w-4xl mx-auto px-4">
      <JsonLd data={webApplicationJsonLd} />
      <JsonLd data={howToJsonLd} />
      <InviteRedirector />

      {/* Hero Section */}
      <div className={`text-center ${sectionSpaceing}`}>
        <PageTitle>
          <h1>{t("hero")}</h1>
        </PageTitle>
        <p className="text-xl text-gray-600 dark:text-gray-300 mt-4 mb-8">
          {t("tagline1")}
          <br />
          {t("tagline2")}
          <br />
          {t("tagline3")}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:max-w-lg sm:mx-auto">
          <div className="flex flex-col items-center sm:items-end sm:flex-1 gap-3">
            <Button asChild>
              <Link href="/sign-up">{t("getStarted")}</Link>
            </Button>
            <Link
              href="/about"
              className="text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 underline"
            >
              {t("learnMore")}
            </Link>
          </div>

          <div className="flex flex-col items-center sm:items-start sm:flex-1 gap-3">
            <Button asChild variant="secondary">
              <Link href="/sign-in">{t("login")}</Link>
            </Button>
            <Link
              href="/faq"
              className="text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 underline"
            >
              {t("faqLink")}
            </Link>
          </div>
        </div>
      </div>

      <Suspense fallback={<MatchesSkeleton />}>
        <Championships />
      </Suspense>

      {/* What is a Bolão? */}
      <section className={`${sectionSpaceing} text-center`}>
        <h2 className="text-2xl font-bold mb-4">{t("whatIsBolao")}</h2>
        <p className="text-gray-700 dark:text-gray-300 max-w-2xl mx-auto">
          {t("whatIsBolaoDesc")}
        </p>
      </section>

      {/* How it Works */}
      <section className={`${sectionSpaceing}`}>
        <h2 className="text-2xl font-bold mb-6 text-center">
          {t("howItWorks")}
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">1</div>
            <h3 className="font-semibold mb-2">{t("step1Title")}</h3>
            <p className="text-gray-600 dark:text-gray-400">{t("step1Desc")}</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">2</div>
            <h3 className="font-semibold mb-2">{t("step2Title")}</h3>
            <p className="text-gray-600 dark:text-gray-400">{t("step2Desc")}</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">3</div>
            <h3 className="font-semibold mb-2">{t("step3Title")}</h3>
            <p className="text-gray-600 dark:text-gray-400">{t("step3Desc")}</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={`${sectionSpaceing}`}>
        <h2 className="text-2xl font-bold mb-6 text-center">{t("whyBolao")}</h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          <div className="flex gap-3">
            <div>
              <h3 className="font-semibold mb-1">{t("featureLeagues")}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t("featureLeaguesDesc")}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div>
              <h3 className="font-semibold mb-1">{t("featureEverywhere")}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t("featureEverywhereDesc")}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div>
              <h3 className="font-semibold mb-1">{t("featureFree")}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t("featureFreeDesc")}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div>
              <h3 className="font-semibold mb-1">{t("featureRealtime")}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t("featureRealtimeDesc")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">{t("readyToStart")}</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          {t("createFirstBolao")}
        </p>
        <Button asChild size="lg">
          <Link href="/sign-up">{t("getStartedFree")}</Link>
        </Button>
      </section>
    </div>
  )
}

export default Home

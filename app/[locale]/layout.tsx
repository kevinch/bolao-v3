import type { Metadata, Viewport } from "next"
import { IBM_Plex_Sans } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations } from "next-intl/server"
import { hasLocale } from "next-intl"
import { notFound } from "next/navigation"
import Header from "@/app/components/header"
import Footer from "@/app/components/footer"
import PushAlertPilot from "@/app/components/pushAlertPilot"
import ScrollToTop from "@/app/components/scrollToTop"
import Script from "next/script"
import { Analytics } from "@vercel/analytics/react"
import { Toaster } from "@/components/ui/toaster"
import { SpeedInsights } from "@vercel/speed-insights/next"
import JsonLd from "@/app/components/jsonLd"
import {
  SITE_URL,
  SITE_NAME,
  getSiteDescription,
  getLocalizedAlternates,
} from "@/app/lib/siteConfig"
import { ThemeProvider } from "@/components/theme-provider"
import { themeColors } from "@/app/lib/themeColors"
import { ClerkThemeProvider } from "@/components/clerk-theme-provider"
import { routing } from "@/i18n/routing"
import { type Locale } from "@/i18n/config"
import "../globals.css"

const Plex = IBM_Plex_Sans({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: true,
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const description = getSiteDescription(locale)
  const openGraphLocale = locale === "pt-br" ? "pt_BR" : "en_US"

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "Bolão.io — Free soccer betting pools with friends",
      template: `%s | ${SITE_NAME}`,
    },
    description,
    keywords: [
      "bolão",
      "bolão online",
      "bolão grátis",
      "criar bolão",
      "soccer betting pool",
      "football prediction game",
      "World Cup pool",
      "Brasileirão",
    ],
    alternates: getLocalizedAlternates(locale, ""),
    openGraph: {
      type: "website",
      url: SITE_URL,
      siteName: SITE_NAME,
      title: "Bolão.io — Free soccer betting pools with friends",
      description,
      locale: openGraphLocale,
      alternateLocale: openGraphLocale === "pt_BR" ? "en_US" : "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
      title: "Bolão.io — Free soccer betting pools with friends",
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

function getWebsiteJsonLd(description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description,
        inLanguage: ["en", "pt-BR"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
      },
    ],
  }
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: themeColors.light },
    { media: "(prefers-color-scheme: dark)", color: themeColors.dark },
  ],
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const messages = await getMessages({ locale })
  const t = await getTranslations({ locale, namespace: "common" })
  const websiteJsonLd = getWebsiteJsonLd(getSiteDescription(locale))
  const htmlLang = locale === "pt-br" ? "pt-BR" : "en"
  const pushAlertTestUserId = process.env.PUSHALERT_TEST_USER_ID

  return (
    <html lang={htmlLang} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://clerk.bolao.io" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://media.api-sports.io" />
        <JsonLd data={websiteJsonLd} />
      </head>
      <body className={Plex.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ClerkThemeProvider
            appearance={{
              elements: {
                footerAction: "hidden",
              },
              layout: {
                shimmer: false,
              },
            }}
          >
            <NextIntlClientProvider locale={locale as Locale} messages={messages}>
              <ScrollToTop />
              <div className="flex min-h-dvh flex-col">
                <a
                  href="#main-content"
                  className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-2 focus:ring-ring"
                >
                  {t("skipToContent")}
                </a>
                <Header />
                <main
                  id="main-content"
                  tabIndex={-1}
                  className="container mx-auto w-full flex-1 px-4 focus:outline-none"
                >
                  {children}
                </main>
                <Footer />
                <Toaster />
                <Analytics />
                <SpeedInsights />
              </div>
              {pushAlertTestUserId ? (
                <PushAlertPilot testUserId={pushAlertTestUserId} />
              ) : null}
            </NextIntlClientProvider>
          </ClerkThemeProvider>
        </ThemeProvider>
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id={process.env.NEXT_PUBLIC_UMAMI_ID}
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}

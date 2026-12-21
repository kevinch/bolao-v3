export const SITE_URL = "https://bolao.io"

export const SITE_NAME = "Bolão.io"

export const SITE_DESCRIPTIONS = {
  en: "Create a free bolão (soccer betting pool) with friends. Predict match results, track live standings and compete for bragging rights. No money involved, 100% free.",
  "pt-br":
    "Crie um bolão de futebol grátis com os amigos. Dê palpites nos resultados, acompanhe a classificação ao vivo e dispute pelo direito de se gabar. Sem dinheiro envolvido, 100% grátis.",
} as const

export const SITE_DESCRIPTION = SITE_DESCRIPTIONS.en

export function getSiteDescription(locale: string) {
  return SITE_DESCRIPTIONS[locale as keyof typeof SITE_DESCRIPTIONS] ?? SITE_DESCRIPTION
}

export const SITE_LOCALES = ["en", "pt-br"] as const

/**
 * Metadata `alternates` for a translated, locale-prefixed page: a canonical URL
 * pointing at the current locale's real URL, plus hreflang alternates for every
 * locale. `path` is the unprefixed route (e.g. "/about", or "" for home).
 */
export function getLocalizedAlternates(locale: string, path: string) {
  return {
    canonical: `/${locale}${path}`,
    languages: Object.fromEntries(
      SITE_LOCALES.map((l) => [l, `/${l}${path}`])
    ),
  }
}

/**
 * schema.org BreadcrumbList JSON-LD for a page's position in the site. `items`
 * are ordered root-first; each `path` is the unprefixed route (e.g. "/news"),
 * resolved to an absolute, locale-prefixed URL.
 */
export function getBreadcrumbJsonLd(
  locale: string,
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}/${locale}${item.path}`,
    })),
  }
}

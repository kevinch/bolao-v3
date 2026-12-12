import type { MetadataRoute } from "next"
import { createClient } from "@/prismicio"
import { SITE_URL } from "@/app/lib/siteConfig"
import { competitionLandings } from "@/app/lib/competitionLandings"
import { locales } from "@/i18n/config"

// Public, localized routes (translated UI): one entry per locale with hreflang
// alternates pointing at the other locale(s).
const localizedPaths = [
  { path: "", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/about", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/faq", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/news", changeFrequency: "weekly" as const, priority: 0.7 },
  { path: "/competitions", changeFrequency: "monthly" as const, priority: 0.7 },
  ...competitionLandings.map(({ slug }) => ({
    path: `/competitions/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
]

function languagesFor(path: string) {
  return Object.fromEntries(
    locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`])
  )
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const localizedRoutes: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    localizedPaths.map(({ path, changeFrequency, priority }) => ({
      url: `${SITE_URL}/${locale}${path}`,
      changeFrequency,
      priority,
      alternates: { languages: languagesFor(path) },
    }))
  )

  // News posts are authored in English and not translated; emit only the
  // canonical English URL for each (see the news page's canonical tag).
  let newsRoutes: MetadataRoute.Sitemap = []
  try {
    const client = createClient()
    const documents = await client.getAllByType("news")

    newsRoutes = documents.map((document) => ({
      url: `${SITE_URL}/en/news/${document.uid}`,
      lastModified: new Date(document.last_publication_date),
      changeFrequency: "monthly",
      priority: 0.6,
    }))
  } catch {
    // CMS unavailable: still serve the static routes.
  }

  return [...localizedRoutes, ...newsRoutes]
}

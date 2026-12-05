import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/prismicio"
import PageTitle from "@/app/components/pageTitle"
import NewsList from "@/app/ui/news/newsList"
import { getLocalizedAlternates } from "@/app/lib/siteConfig"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "news" })

  return {
    title: t("title"),
    description: t("metaDescription"),
    alternates: getLocalizedAlternates(locale, "/news"),
  }
}

async function News() {
  const t = await getTranslations("news")
  const client = createClient()
  const documents = await client.getAllByType("news", {
    orderings: [
      { field: "document.first_publication_date", direction: "desc" },
    ],
  })

  return (
    <div className="news-container">
      <PageTitle center={true}>
        <h1>{t("title")}</h1>
      </PageTitle>

      {documents && <NewsList documents={documents} />}
    </div>
  )
}

export default News

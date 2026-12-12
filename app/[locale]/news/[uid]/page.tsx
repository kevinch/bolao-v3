import type { Metadata } from "next"
import { Link } from "@/i18n/navigation"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ChevronLeftIcon } from "@radix-ui/react-icons"
import { asText, asImageSrc } from "@prismicio/client"
import { PrismicRichText } from "@prismicio/react"
import { createClient } from "@/prismicio"
import { Button } from "@/components/ui/button"
import PageTitle from "@/app/components/pageTitle"
import JsonLd from "@/app/components/jsonLd"
import { formatDateNews } from "@/app/lib/utils"
import { SITE_URL, SITE_NAME, getBreadcrumbJsonLd } from "@/app/lib/siteConfig"

type Props = {
  params: Promise<{ uid: string }>
}

async function getDocument(uid: string) {
  const client = createClient()
  return client.getByUID("news", uid).catch(() => null)
}

// Prerender every published news post at build time (Phase 3 — ISR). The parent
// `[locale]` segment generates the locales, so each post is built for both.
// `dynamicParams` stays at its default (true): posts published after a build
// render on demand and are then cached, kept fresh by the `prismic` tag that
// `POST /api/revalidate` revalidates.
export async function generateStaticParams() {
  const client = createClient()
  const posts = await client.getAllByType("news")

  return posts
    .map((post) => post.uid)
    .filter((uid): uid is string => Boolean(uid))
    .map((uid) => ({ uid }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { uid } = await props.params
  const document = await getDocument(uid)

  if (!document) return {}

  const title = document.data.meta_title || asText(document.data.title)
  const description =
    document.data.meta_description ||
    asText(document.data.content).slice(0, 160)
  const image = asImageSrc(document.data.meta_image)

  return {
    title,
    description,
    alternates: {
      // News posts are authored in English and not translated; both locale
      // URLs resolve to the same content, so canonicalize to the English URL.
      canonical: `/en/news/${uid}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/en/news/${uid}`,
      publishedTime: document.first_publication_date,
      modifiedTime: document.last_publication_date,
      ...(image && { images: [image] }),
    },
  }
}

async function NewsPost(props: Props) {
  const { uid } = await props.params
  const document = await getDocument(uid)

  if (!document) notFound()

  const t = await getTranslations("news")
  const title = asText(document.data.title)

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description:
      document.data.meta_description ||
      asText(document.data.content).slice(0, 160),
    datePublished: document.first_publication_date,
    dateModified: document.last_publication_date,
    mainEntityOfPage: `${SITE_URL}/en/news/${uid}`,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
  }

  // News is authored in English and canonicalized to /en (see generateMetadata),
  // so the breadcrumb trail uses the English URLs to match.
  const breadcrumbJsonLd = getBreadcrumbJsonLd("en", [
    { name: SITE_NAME, path: "" },
    { name: t("title"), path: "/news" },
    { name: title, path: `/news/${uid}` },
  ])

  return (
    <article className="max-w-2xl mx-auto" lang="en">
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <PageTitle center={true}>
        <h1>{title}</h1>
      </PageTitle>

      <div className="text-sm mb-12 text-muted-foreground text-center">
        {formatDateNews(document.first_publication_date)}
      </div>

      <div className="news-container">
        <PrismicRichText field={document.data.content} />
      </div>

      <footer className="mt-12 border-t pt-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/news">
            <ChevronLeftIcon aria-hidden />
            {t("backToNews")}
          </Link>
        </Button>
      </footer>
    </article>
  )
}

export default NewsPost

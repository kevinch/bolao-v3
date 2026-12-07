import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import PageTitle from "@/app/components/pageTitle"
import ContactForm from "./contactForm"
import { getLocalizedAlternates } from "@/app/lib/siteConfig"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "contact" })

  return {
    title: t("title"),
    description: t("metaDescription"),
    alternates: getLocalizedAlternates(locale, "/contact"),
  }
}

export default async function ContactPage() {
  const t = await getTranslations("contact")

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle center>
        <h1>{t("title")}</h1>
      </PageTitle>
      <p className="mb-8 text-center text-muted-foreground">{t("intro")}</p>
      <ContactForm />
    </div>
  )
}

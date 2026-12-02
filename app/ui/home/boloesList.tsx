import { Link } from "@/i18n/navigation"
import { getTranslations } from "next-intl/server"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { fetchBoloesByUserId } from "@/app/lib/data"
import { auth } from "@clerk/nextjs/server"
import { Bolao } from "@/app/lib/definitions"
import BolaoCard from "@/app/components/bolaoCard"

async function getData(userId: string) {
  const result = await fetchBoloesByUserId(userId)

  return result
}

async function BoloesList(props: { boloes?: Bolao[]; userId?: string } = {}) {
  const userId = props.userId ?? (await auth()).userId
  const t = await getTranslations("bolaoList")

  if (!userId) {
    return
  }

  const data = props.boloes ?? await getData(userId)

  if (data.length === 0) {
    return (
      <div className="flex items-center flex-col space-y-8 uppercase">
        <Button asChild size="lg">
          <Link href="/bolao/create">{t("createBolao")}</Link>
        </Button>
      </div>
    )
  }

  const activeGroup: Bolao[] = []
  const pastGroup: Bolao[] = []
  const currentYear = new Date().getFullYear()
  const today = new Date()

  const sortedData = [...data].sort((a, b) => {
    if (b.year !== a.year) {
      return b.year - a.year
    }
    const timeA = a.start ? new Date(a.start).getTime() : 0
    const timeB = b.start ? new Date(b.start).getTime() : 0
    return timeB - timeA
  })

  sortedData.forEach((el: Bolao) => {
    if (el.year === currentYear) {
      activeGroup.push(el)
    } else if (el.end) {
      const groupEndDate = new Date(el.end)

      if (groupEndDate >= today) {
        activeGroup.push(el)
      } else {
        pastGroup.push(el)
      }
    } else {
      pastGroup.push(el)
    }
  })

  return (
    <section aria-labelledby="your-boloes-title">
      <h2 id="your-boloes-title" className="mb-4 text-xl font-bold">{t("title")}</h2>
      <Tabs defaultValue="account" className="">
        <div className="flex justify-between mb-4">
          <TabsList>
            <TabsTrigger value="account">
              {t("activeBoloes", { count: activeGroup.length })}
            </TabsTrigger>
            <TabsTrigger value="password">
              {t("pastBoloes", { count: pastGroup.length })}
            </TabsTrigger>
          </TabsList>

          <Button asChild size="sm">
            <Link href="/bolao/create">{t("createBolaoShort")}</Link>
          </Button>
        </div>
        <TabsContent value="account">
          {activeGroup.map((el: Bolao) => (
            <BolaoCard key={el.id} bolao={el} userId={userId} />
          ))}
        </TabsContent>
        <TabsContent value="password">
          {pastGroup.map((el: Bolao) => (
            <BolaoCard key={el.id} bolao={el} userId={userId} />
          ))}
        </TabsContent>
      </Tabs>
    </section>
  )
}

export default BoloesList

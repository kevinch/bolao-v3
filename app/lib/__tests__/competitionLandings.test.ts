import { describe, it, expect } from "vitest"
import {
  competitionLandings,
  findCompetitionLanding,
} from "../competitionLandings"
import { FOOTBALL_API_SPORTS_LEAGUES } from "../utils"
import en from "@/messages/en.json"
import ptBr from "@/messages/pt-br.json"

const PAGE_FIELDS = [
  "name",
  "h1",
  "metaTitle",
  "metaDescription",
  "intro",
  "highlight",
  "howToName",
] as const

const SHARED_KEYS = [
  "indexTitle",
  "indexSubtitle",
  "indexMetaTitle",
  "indexMetaDescription",
  "breadcrumbHome",
  "breadcrumbIndex",
  "backToAll",
  "howToTitle",
  "step1Title",
  "step1Desc",
  "step2Title",
  "step2Desc",
  "step3Title",
  "step3Desc",
  "whyTitle",
  "benefitFreeTitle",
  "benefitFreeDesc",
  "benefitLiveTitle",
  "benefitLiveDesc",
  "benefitAnywhereTitle",
  "benefitAnywhereDesc",
  "ctaTitle",
  "ctaButton",
  "ctaButtonAria",
] as const

const supportedLeagueIds = new Set(FOOTBALL_API_SPORTS_LEAGUES.map((l) => l.id))

describe("competitionLandings", () => {
  it("has unique slugs and keys", () => {
    const slugs = competitionLandings.map((c) => c.slug)
    const keys = competitionLandings.map((c) => c.key)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it("references a supported api-football league for every landing", () => {
    for (const { slug, leagueId } of competitionLandings) {
      expect(supportedLeagueIds.has(leagueId), slug).toBe(true)
    }
  })

  it("resolves a landing by slug and returns undefined otherwise", () => {
    expect(findCompetitionLanding("world-cup")?.leagueId).toBe(1)
    expect(findCompetitionLanding("not-a-competition")).toBeUndefined()
  })

  it.each([
    ["en", en],
    ["pt-br", ptBr],
  ])("has complete competitionLanding translations in %s", (_locale, messages) => {
    const landing = (messages as Record<string, Record<string, unknown>>)
      .competitionLanding
    expect(landing).toBeDefined()

    for (const key of SHARED_KEYS) {
      expect(landing[key], key).toBeTruthy()
    }

    const pages = landing.pages as Record<string, Record<string, unknown>>
    for (const { key } of competitionLandings) {
      const page = pages[key]
      expect(page, key).toBeDefined()
      for (const field of PAGE_FIELDS) {
        expect(page[field], `${key}.${field}`).toBeTruthy()
      }
    }
  })
})

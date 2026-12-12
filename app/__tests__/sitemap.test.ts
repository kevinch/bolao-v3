import { describe, it, expect, vi, beforeEach } from "vitest"
import sitemap from "../sitemap"
import { createClient } from "@/prismicio"
import { SITE_URL } from "@/app/lib/siteConfig"
import { competitionLandings } from "@/app/lib/competitionLandings"

vi.mock("@/prismicio")

describe("sitemap", () => {
  const mockClient = {
    getAllByType: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    ;(createClient as ReturnType<typeof vi.fn>).mockReturnValue(mockClient)
  })

  it("includes locale-prefixed static routes with hreflang alternates", async () => {
    mockClient.getAllByType.mockResolvedValue([])

    const result = await sitemap()

    expect(result).toEqual(
      expect.arrayContaining([
        {
          url: `${SITE_URL}/en`,
          changeFrequency: "weekly",
          priority: 1,
          alternates: {
            languages: {
              en: `${SITE_URL}/en`,
              "pt-br": `${SITE_URL}/pt-br`,
            },
          },
        },
        {
          url: `${SITE_URL}/pt-br/about`,
          changeFrequency: "monthly",
          priority: 0.8,
          alternates: {
            languages: {
              en: `${SITE_URL}/en/about`,
              "pt-br": `${SITE_URL}/pt-br/about`,
            },
          },
        },
      ])
    )
  })

  it("adds English-canonical news article routes from Prismic", async () => {
    mockClient.getAllByType.mockResolvedValue([
      {
        uid: "world-cup-preview",
        last_publication_date: "2026-01-15T12:00:00.000Z",
      },
    ])

    const result = await sitemap()

    expect(createClient).toHaveBeenCalledOnce()
    expect(mockClient.getAllByType).toHaveBeenCalledWith("news")
    expect(result).toContainEqual({
      url: `${SITE_URL}/en/news/world-cup-preview`,
      lastModified: new Date("2026-01-15T12:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 0.6,
    })
  })

  it("returns static routes when Prismic is unavailable", async () => {
    mockClient.getAllByType.mockRejectedValue(new Error("CMS down"))

    const result = await sitemap()

    // 2 locales × (home, /about, /faq, /news, /competitions index + one page
    // per curated competition)
    const expectedStaticRoutes = 2 * (5 + competitionLandings.length)
    expect(result).toHaveLength(expectedStaticRoutes)
    expect(result.every((entry) => !entry.url.includes("/news/"))).toBe(true)
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// data.ts imports @vercel/postgres at module load; stub it so the football
// fetch helpers can be imported in isolation.
vi.mock("@vercel/postgres", () => ({ sql: vi.fn() }))

import { fetchLeague, fetchRounds, fetchFixtures, fetchStandings } from "../data"

const fetchMock = vi.fn()
const ok = (response: unknown) => ({ ok: true, json: async () => ({ response }) })

describe("api-football data fetches are cached by volatility", () => {
  beforeEach(() => {
    vi.stubEnv("RAPID_API_KEY", "test-key")
    vi.stubGlobal("fetch", fetchMock)
    fetchMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it("caches league metadata for 6h with the football-league tag", async () => {
    fetchMock.mockResolvedValue(ok([{ id: 39, name: "Premier League" }]))
    await fetchLeague(39)
    expect(fetchMock.mock.calls[0][1].next).toEqual({
      revalidate: 21600,
      tags: ["football-league"],
    })
  })

  it("caches round names for 1h with the football-rounds tag", async () => {
    fetchMock.mockResolvedValue(ok(["Regular Season - 1"]))
    await fetchRounds({ leagueId: "39", year: 2026 })
    expect(fetchMock.mock.calls[0][1].next).toEqual({
      revalidate: 3600,
      tags: ["football-rounds"],
    })
  })

  it("caches fixtures for 5m with the football-fixtures tag", async () => {
    fetchMock.mockResolvedValue(ok([]))
    await fetchFixtures({ leagueId: "39", year: 2026 })
    expect(fetchMock.mock.calls[0][1].next).toEqual({
      revalidate: 300,
      tags: ["football-fixtures"],
    })
  })

  it("caches standings for 5m with the football-standings tag", async () => {
    fetchMock.mockResolvedValue(ok([{ league: { standings: [] } }]))
    await fetchStandings({ leagueId: "39", year: 2026 })
    expect(fetchMock.mock.calls[0][1].next).toEqual({
      revalidate: 300,
      tags: ["football-standings"],
    })
  })
})

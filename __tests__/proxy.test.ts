import { describe, it, expect, vi } from "vitest"

// proxy.ts wires up Clerk + next-intl middleware at module load; stub those so
// the test can import the real `config` object without pulling in the Next.js
// server runtime.
vi.mock("@clerk/nextjs/server", () => ({
  clerkMiddleware: (handler: unknown) => handler,
  createRouteMatcher: () => () => false,
}))
vi.mock("next-intl/middleware", () => ({ default: () => () => undefined }))

const { config } = await import("../proxy")

// The first matcher entry decides which requests reach the locale-prefixing
// middleware. Paths it matches get run through next-intl, which (with
// localePrefix: "always") 307-redirects them to a /en/... URL. The metadata
// routes have no locale-prefixed variant, so they MUST be excluded here or they
// 404 in production.
const matcher = new RegExp(config.matcher[0])

describe("proxy matcher", () => {
  it("excludes the sitemap and robots metadata routes", () => {
    expect(matcher.test("/sitemap.xml")).toBe(false)
    expect(matcher.test("/robots.txt")).toBe(false)
  })

  it("still runs for localized app routes", () => {
    expect(matcher.test("/")).toBe(true)
    expect(matcher.test("/en/about")).toBe(true)
    expect(matcher.test("/pt-br/bolao")).toBe(true)
    expect(matcher.test("/news")).toBe(true)
  })
})

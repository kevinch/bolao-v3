import { test, expect } from "@playwright/test"

// Regression guard for the locale middleware (localePrefix: "always"), which
// previously 307-redirected these metadata routes to a nonexistent /en/...
// path and 404ed. `maxRedirects: 0` makes any such redirect fail the test
// instead of being silently followed.
test.describe("Metadata routes", () => {
  test("serves sitemap.xml directly with a 200 and XML content type", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml", { maxRedirects: 0 })

    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("xml")
    expect(await response.text()).toContain("<urlset")
  })

  test("serves robots.txt directly with a 200 and text content type", async ({
    request,
  }) => {
    const response = await request.get("/robots.txt", { maxRedirects: 0 })

    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("text/plain")
    expect(await response.text()).toContain("Sitemap:")
  })
})

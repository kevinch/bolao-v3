import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import createMiddleware from "next-intl/middleware"
import { routing } from "@/i18n/routing"

const intlMiddleware = createMiddleware(routing)

// Protected routes are locale-prefixed (e.g. /en/bolao, /pt-br/admin).
const isProtectedRoute = createRouteMatcher([
  "/(en|pt-br)/bolao(.*)",
  "/(en|pt-br)/admin(.*)",
])

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect()

  // API routes are not localized; let them pass through untouched.
  if (req.nextUrl.pathname.startsWith("/api")) return

  return intlMiddleware(req)
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params.
    // `xml`/`txt` keep the metadata routes (sitemap.xml, robots.txt) out of the
    // locale-prefixing middleware, which would otherwise 307 them to a
    // nonexistent /en/... path and 404.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|xml|txt)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
}

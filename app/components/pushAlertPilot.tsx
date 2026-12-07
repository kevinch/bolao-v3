"use client"

import { useAuth } from "@clerk/nextjs"
import Script from "next/script"
import ServiceWorkerRegistration from "./serviceWorkerRegistration"

// PushAlert pilot: only load the service worker + PushAlert script for the
// designated test user. Reading auth on the client (instead of `auth()` in the
// layout) keeps public pages statically renderable.
export default function PushAlertPilot({
  testUserId,
}: {
  testUserId: string
}) {
  const { isLoaded, userId } = useAuth()

  if (!isLoaded || userId !== testUserId) return null

  return (
    <>
      <ServiceWorkerRegistration />
      <Script
        src="https://cdn.pushalert.co/integrate_b0aea8d8062166fd960b713c02407dfc.js"
        strategy="afterInteractive"
      />
    </>
  )
}

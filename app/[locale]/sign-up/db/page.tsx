"use client"

import { useEffect } from "react"
import { createUser } from "@/app/lib/actions"
import { useUser } from "@clerk/nextjs"
import { useRouter } from "@/i18n/navigation"

function SaveUserInDb() {
  const { user } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (user?.id) {
      createUser({ id: user.id, role: "default" })
      router.push("/")
    }
  }, [user, router])

  return
}

export default SaveUserInDb

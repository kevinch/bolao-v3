"use client"

import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { rememberCompetition } from "@/app/lib/competitionIntent"

// CTA from a competition landing page into sign-up with the competition
// preselected. The `competitionId` query param carries the intent, and
// `rememberCompetition` mirrors it into sessionStorage so it survives the
// Clerk auth redirect (same pattern as the home-page championship cards).
export default function CompetitionCta({
  leagueId,
  label,
  ariaLabel,
}: {
  leagueId: number
  label: string
  ariaLabel: string
}) {
  return (
    <Button asChild size="lg">
      <Link
        href={`/sign-up?competitionId=${leagueId}`}
        prefetch={false}
        onClick={() => rememberCompetition(String(leagueId))}
        aria-label={ariaLabel}
      >
        {label}
      </Link>
    </Button>
  )
}

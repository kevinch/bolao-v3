// Curated SEO landing pages for the highest-intent competitions. Each one is a
// static, crawlable entry point (e.g. "World Cup prediction pool") that search
// engines and AI assistants can cite, with a CTA into the sign-up + create flow
// that carries the competition preselected via `competitionId`.
//
// `leagueId` references an entry in FOOTBALL_API_SPORTS_LEAGUES (app/lib/utils);
// `key` indexes the `competitionLanding.pages.<key>` translations in
// messages/en.json and messages/pt-br.json. Keep all three in sync.

export type CompetitionLanding = {
  slug: string
  leagueId: number
  key: string
}

export const competitionLandings = [
  { slug: "world-cup", leagueId: 1, key: "worldCup" },
  { slug: "brasileirao", leagueId: 71, key: "brasileirao" },
  { slug: "champions-league", leagueId: 2, key: "championsLeague" },
  { slug: "premier-league", leagueId: 39, key: "premierLeague" },
  { slug: "libertadores", leagueId: 13, key: "libertadores" },
  { slug: "copa-america", leagueId: 9, key: "copaAmerica" },
  { slug: "la-liga", leagueId: 140, key: "laLiga" },
  { slug: "copa-do-brasil", leagueId: 73, key: "copaDoBrasil" },
] as const satisfies readonly CompetitionLanding[]

export function findCompetitionLanding(slug: string) {
  return competitionLandings.find((competition) => competition.slug === slug)
}

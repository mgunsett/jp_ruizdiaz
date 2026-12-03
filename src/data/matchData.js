export function docToMatch(data) {
  return {
    home:      { name: data.home_team, shield: data.home_shield || null },
    away:      { name: data.away_team, shield: data.away_shield || null },
    homeScore: data.home_score ?? null,
    awayScore: data.away_score ?? null,
    date:      data.match_date,
    stadium:   data.stadium || '',
    competition: data.competition || '',
  }
}

export const defaultMatches = {
  last: {
    home:      { name: 'Emelec', shield: null },
    away:      { name: 'Delfín SC', shield: null },
    homeScore: 2,
    awayScore: 1,
    date:      '16 Nov 2026',
    stadium:   'George Capwell',
    competition: 'LigaPro',
  },
  next: {
    home:      { name: 'Barcelona SC', shield: null },
    away:      { name: 'Emelec', shield: null },
    homeScore: null,
    awayScore: null,
    date:      '30 Nov 2026',
    stadium:   'Monumental',
    competition: 'LigaPro',
  },
}
